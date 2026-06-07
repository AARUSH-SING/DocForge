import { Editor } from '@tiptap/react';

interface Props {
  editor: Editor | null;
}

export default function EditorToolbar({ editor }: Props) {
  if (!editor) return null;

  const btn = (label: string, active: boolean, onClick: () => void, title?: string) => (
    <button
      type="button"
      className={`toolbar-btn ${active ? 'active' : ''}`}
      onClick={onClick}
      title={title || label}
    >
      {label}
    </button>
  );

  return (
    <div className="editor-toolbar">
      <div className="toolbar-group">
        <span className="toolbar-group-label">Style</span>
        {btn('B', editor.isActive('bold'), () => editor.chain().focus().toggleBold().run(), 'Bold')}
        {btn('I', editor.isActive('italic'), () => editor.chain().focus().toggleItalic().run(), 'Italic')}
        {btn('U', editor.isActive('underline'), () => editor.chain().focus().toggleUnderline().run(), 'Underline')}
      </div>

      <span className="toolbar-divider" />

      <div className="toolbar-group">
        <span className="toolbar-group-label">Headings</span>
        {btn('H1', editor.isActive('heading', { level: 1 }), () =>
          editor.chain().focus().toggleHeading({ level: 1 }).run(), 'Heading 1')}
        {btn('H2', editor.isActive('heading', { level: 2 }), () =>
          editor.chain().focus().toggleHeading({ level: 2 }).run(), 'Heading 2')}
        {btn('H3', editor.isActive('heading', { level: 3 }), () =>
          editor.chain().focus().toggleHeading({ level: 3 }).run(), 'Heading 3')}
      </div>

      <span className="toolbar-divider" />

      <div className="toolbar-group">
        <span className="toolbar-group-label">Lists</span>
        {btn('•', editor.isActive('bulletList'), () =>
          editor.chain().focus().toggleBulletList().run(), 'Bullet list')}
        {btn('1.', editor.isActive('orderedList'), () =>
          editor.chain().focus().toggleOrderedList().run(), 'Numbered list')}
      </div>
    </div>
  );
}
