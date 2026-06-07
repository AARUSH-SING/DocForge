import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import { api, Document } from '../api';
import EditorToolbar from '../components/EditorToolbar';
import SharePanel from '../components/SharePanel';

export default function EditorPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [doc, setDoc] = useState<Document | null>(null);
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'unsaved'>('saved');
  const [showShare, setShowShare] = useState(false);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const contentLoadedRef = useRef(false);

  const editor = useEditor({
    extensions: [StarterKit, Underline],
    content: '',
    onUpdate: () => {
      if (contentLoadedRef.current) {
        setSaveStatus('unsaved');
        scheduleSave();
      }
    },
  });

  const loadDocument = useCallback(async () => {
    if (!id) return;
    try {
      const data = await api.getDocument(id);
      setDoc(data);
      setTitle(data.title);
      contentLoadedRef.current = false;
      editor?.commands.setContent(data.content);
      setTimeout(() => {
        contentLoadedRef.current = true;
      }, 100);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load document');
    } finally {
      setLoading(false);
    }
  }, [id, editor]);

  useEffect(() => {
    loadDocument();
  }, [loadDocument]);

  const save = useCallback(async () => {
    if (!id || !editor) return;
    setSaveStatus('saving');
    try {
      const updated = await api.updateDocument(id, {
        title,
        content: editor.getHTML(),
      });
      setDoc((prev) => (prev ? { ...prev, ...updated } : updated));
      setSaveStatus('saved');
    } catch (err) {
      setSaveStatus('unsaved');
      setError(err instanceof Error ? err.message : 'Failed to save');
    }
  }, [id, title, editor]);

  const scheduleSave = useCallback(() => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => save(), 1500);
  }, [save]);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, []);

  const handleTitleChange = (newTitle: string) => {
    setTitle(newTitle);
    setSaveStatus('unsaved');
    scheduleSave();
  };

  const handleDelete = async () => {
    if (!id || !doc || doc.access !== 'owner') return;
    if (!confirm('Delete this document permanently?')) return;
    try {
      await api.deleteDocument(id);
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete');
    }
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <span>Loading document…</span>
      </div>
    );
  }
  if (error && !doc) return <div className="loading-screen error-banner">{error}</div>;
  if (!doc) return null;

  const saveLabel =
    saveStatus === 'saving' ? 'Saving…' : saveStatus === 'saved' ? 'All changes saved' : 'Unsaved changes';

  return (
    <div className="editor-page">
      <header className="editor-header">
        <button className="btn btn-ghost back-btn" onClick={() => navigate('/')}>
          ← Documents
        </button>
        <div className="title-wrap">
          <input
            className="title-input"
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder="Untitled Document"
          />
        </div>
        <div className="editor-header-actions">
          <div className={`save-indicator save-${saveStatus}`}>
            <span className="save-dot" />
            {saveLabel}
          </div>
          <span className={`badge badge-${doc.access}`}>{doc.access}</span>
          <button
            className={`btn btn-secondary btn-sm ${showShare ? 'btn-active' : ''}`}
            onClick={() => setShowShare(!showShare)}
          >
            Share
          </button>
          {doc.access === 'owner' && (
            <button className="btn btn-danger btn-sm" onClick={handleDelete}>
              Delete
            </button>
          )}
        </div>
      </header>

      <div className="editor-body">
        <div className="editor-main">
          <EditorToolbar editor={editor} />
          <div className="editor-content-wrap">
            <div className="editor-paper">
              <EditorContent editor={editor} className="editor-content" />
            </div>
          </div>
        </div>

        {showShare && (
          <aside className="editor-sidebar">
            <SharePanel document={doc} onUpdate={loadDocument} />
          </aside>
        )}
      </div>

      {error && <div className="toast-error">{error}</div>}
    </div>
  );
}
