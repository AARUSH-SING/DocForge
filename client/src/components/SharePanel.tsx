import { useState, useEffect } from 'react';
import { api, User, Document } from '../api';

interface Props {
  document: Document;
  onUpdate: () => void;
}

export default function SharePanel({ document, onUpdate }: Props) {
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const isOwner = document.access === 'owner';

  useEffect(() => {
    if (isOwner) {
      api.getUsers().then(setUsers).catch(() => {});
    }
  }, [isOwner]);

  const sharedUserIds = new Set(document.shares?.map((s) => s.user.id) ?? []);
  const availableUsers = users.filter(
    (u) => u.id !== document.owner.id && !sharedUserIds.has(u.id)
  );

  const handleShare = async () => {
    if (!selectedUserId) return;
    setLoading(true);
    setError('');
    try {
      await api.shareDocument(document.id, selectedUserId);
      setSelectedUserId('');
      onUpdate();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to share');
    } finally {
      setLoading(false);
    }
  };

  const handleUnshare = async (userId: string) => {
    setLoading(true);
    setError('');
    try {
      await api.unshareDocument(document.id, userId);
      onUpdate();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove access');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="share-panel">
      <h3>Sharing</h3>

      <div className="share-owner">
        <span className="share-label">Owner</span>
        <div className="share-user">
          <span className="avatar">{document.owner.name[0]}</span>
          <div>
            <div className="share-name">{document.owner.name}</div>
            <div className="share-email">{document.owner.email}</div>
          </div>
        </div>
      </div>

      {document.shares && document.shares.length > 0 && (
        <div className="share-list">
          <span className="share-label">Shared with</span>
          {document.shares.map((share) => (
            <div key={share.id} className="share-user">
              <span className="avatar">{share.user.name[0]}</span>
              <div className="share-user-info">
                <div className="share-name">{share.user.name}</div>
                <div className="share-email">{share.user.email}</div>
              </div>
              {isOwner && (
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => handleUnshare(share.user.id)}
                  disabled={loading}
                >
                  Remove
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {isOwner && (
        <div className="share-add">
          <select
            value={selectedUserId}
            onChange={(e) => setSelectedUserId(e.target.value)}
            disabled={loading || availableUsers.length === 0}
          >
            <option value="">Select a teammate…</option>
            {availableUsers.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name} ({u.email})
              </option>
            ))}
          </select>
          <button
            className="btn btn-primary btn-sm"
            onClick={handleShare}
            disabled={!selectedUserId || loading}
          >
            Share
          </button>
        </div>
      )}

      {!isOwner && (
        <p className="share-readonly">You have edit access to this shared document.</p>
      )}

      {error && <div className="error-banner error-sm">{error}</div>}
    </div>
  );
}
