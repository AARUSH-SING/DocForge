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

  const firstName = user?.name.split(' ')[0] ?? 'there';

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="header-left">
          <span className="logo">
            <span className="logo-icon logo-icon-sm">A</span>
            Ajaia Docs
          </span>
        </div>
        <div className="header-right">
          <div className="user-pill">
            <span className="avatar avatar-sm">{user?.name[0]}</span>
            <span className="user-name">{user?.name}</span>
          </div>
          <button className="btn btn-ghost" onClick={logout}>
            Sign out
          </button>
        </div>
      </header>

      <main className="dashboard-main">
        <section className="welcome-banner">
          <div className="welcome-text">
            <h1>Good to see you, {firstName}</h1>
            <p>Pick up where you left off or start something new.</p>
          </div>
          <div className="welcome-stats">
            <div className="stat-card">
              <span className="stat-value">{owned.length}</span>
              <span className="stat-label">Owned</span>
            </div>
            <div className="stat-card stat-card-shared">
              <span className="stat-value">{shared.length}</span>
              <span className="stat-label">Shared</span>
            </div>
          </div>
        </section>

        <div className="dashboard-toolbar">
          <div className="toolbar-actions">
            <button className="btn btn-primary" onClick={handleCreate}>
              <span className="btn-icon">+</span>
              New Document
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
            >
              <span className="btn-icon">↑</span>
              {uploading ? 'Uploading…' : 'Import file'}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".txt,.md,.markdown"
              onChange={handleUpload}
              hidden
            />
          </div>
          <p className="upload-hint">
            Supports <code>.txt</code> and <code>.md</code> · max 2 MB
          </p>
        </div>

        {error && <div className="error-banner">{error}</div>}

        {loading ? (
          <div className="loading-state">
            <div className="spinner" />
            <span>Loading your documents…</span>
          </div>
        ) : (
          <>
            <DocumentSection
              title="Owned by me"
              badge="owner"
              documents={owned}
              emptyMessage="No documents yet — create one or import a file to get started."
              onOpen={(id) => navigate(`/doc/${id}`)}
              formatDate={formatDate}
            />

            <DocumentSection
              title="Shared with me"
              badge="shared"
              documents={shared}
              emptyMessage="When someone shares a document with you, it will appear here."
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
    <section className={`doc-section doc-section-${badge}`}>
      <h2>
        {title}
        <span className={`badge badge-${badge}`}>{badge}</span>
        <span className="doc-count">{documents.length}</span>
      </h2>
      {documents.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">{badge === 'owner' ? '📝' : '👥'}</div>
          <p>{emptyMessage}</p>
        </div>
      ) : (
        <div className="doc-grid">
          {documents.map((doc) => (
            <button key={doc.id} className={`doc-card doc-card-${badge}`} onClick={() => onOpen(doc.id)}>
              <div className={`doc-card-icon doc-card-icon-${badge}`}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="16" y1="13" x2="8" y2="13" />
                  <line x1="16" y1="17" x2="8" y2="17" />
                </svg>
              </div>
              <div className="doc-card-body">
                <h3>{doc.title}</h3>
                <p className="doc-meta">
                  {badge === 'shared' && <span className="doc-owner">by {doc.owner.name}</span>}
                  <span className="doc-date">{formatDate(doc.updatedAt)}</span>
                </p>
              </div>
              <span className="doc-card-arrow">→</span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
