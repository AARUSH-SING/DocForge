import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api, DocumentSummary } from '../api';

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [owned, setOwned] = useState<DocumentSummary[]>([]);
  const [shared, setShared] = useState<DocumentSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadDocuments = async () => {
    try {
      const data = await api.listDocuments();
      setOwned(data.owned);
      setShared(data.shared);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load documents');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDocuments();
  }, []);

  const handleCreate = async () => {
    try {
      const doc = await api.createDocument('Untitled Document');
      navigate(`/doc/${doc.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create document');
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const doc = await api.uploadFile(file);
      navigate(`/doc/${doc.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="header-left">
          <span className="logo">Ajaia Docs</span>
        </div>
        <div className="header-right">
          <span className="user-name">{user?.name}</span>
          <button className="btn btn-ghost" onClick={logout}>
            Sign out
          </button>
        </div>
      </header>

      <main className="dashboard-main">
        <div className="dashboard-toolbar">
          <h1>My Documents</h1>
          <div className="toolbar-actions">
            <button className="btn btn-secondary" onClick={() => fileInputRef.current?.click()} disabled={uploading}>
              {uploading ? 'Uploading…' : '↑ Import file'}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".txt,.md,.markdown"
              onChange={handleUpload}
              hidden
            />
            <button className="btn btn-primary" onClick={handleCreate}>
              + New Document
            </button>
          </div>
        </div>

        <p className="upload-hint">
          Supported import formats: <code>.txt</code>, <code>.md</code> (max 2 MB)
        </p>

        {error && <div className="error-banner">{error}</div>}

        {loading ? (
          <div className="loading-state">Loading documents…</div>
        ) : (
          <>
            <DocumentSection
              title="Owned by me"
              badge="owner"
              documents={owned}
              emptyMessage="No documents yet. Create one or import a file."
              onOpen={(id) => navigate(`/doc/${id}`)}
              formatDate={formatDate}
            />

            <DocumentSection
              title="Shared with me"
              badge="shared"
              documents={shared}
              emptyMessage="No shared documents yet."
              onOpen={(id) => navigate(`/doc/${id}`)}
              formatDate={formatDate}
            />
          </>
        )}
      </main>
    </div>
  );
}

function DocumentSection({
  title,
  badge,
  documents,
  emptyMessage,
  onOpen,
  formatDate,
}: {
  title: string;
  badge: 'owner' | 'shared';
  documents: DocumentSummary[];
  emptyMessage: string;
  onOpen: (id: string) => void;
  formatDate: (iso: string) => string;
}) {
  return (
    <section className="doc-section">
      <h2>
        {title}
        <span className={`badge badge-${badge}`}>{badge}</span>
      </h2>
      {documents.length === 0 ? (
        <p className="empty-state">{emptyMessage}</p>
      ) : (
        <div className="doc-grid">
          {documents.map((doc) => (
            <button key={doc.id} className="doc-card" onClick={() => onOpen(doc.id)}>
              <div className="doc-card-icon">📄</div>
              <div className="doc-card-body">
                <h3>{doc.title}</h3>
                <p className="doc-meta">
                  {badge === 'shared' && <span>by {doc.owner.name} · </span>}
                  {formatDate(doc.updatedAt)}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
