import { useState, useEffect, useRef } from 'react';
import { Pin, Paperclip, X, Tag } from 'lucide-react';

const COLORS = ['#ffffff', '#fef9c3', '#dcfce7', '#dbeafe', '#fce7f3', '#ede9fe', '#ffedd5', '#f1f5f9'];

export default function NoteForm({ onSubmit, editNote, onCancel }) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState('');
  const [color, setColor] = useState('#ffffff');
  const [pinned, setPinned] = useState(false);
  const [files, setFiles] = useState([]);
  const [keepAttachments, setKeepAttachments] = useState([]);
  const fileRef = useRef();

  useEffect(() => {
    if (editNote) {
      setTitle(editNote.title);
      setContent(editNote.content);
      setTags(editNote.tags || []);
      setColor(editNote.color || '#ffffff');
      setPinned(editNote.pinned || false);
      setKeepAttachments(editNote.attachments || []);
      setFiles([]);
    } else {
      setTitle(''); setContent(''); setTags([]); setColor('#ffffff');
      setPinned(false); setFiles([]); setKeepAttachments([]);
    }
  }, [editNote]);

  const addTag = (e) => {
    if ((e.key === 'Enter' || e.key === ',') && tagInput.trim()) {
      e.preventDefault();
      const t = tagInput.trim().replace(/,/g, '');
      if (!tags.includes(t)) setTags([...tags, t]);
      setTagInput('');
    }
  };

  const removeTag = (t) => setTags(tags.filter(x => x !== t));
  const removeKeptAttachment = (filename) => setKeepAttachments(keepAttachments.filter(a => a.filename !== filename));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    const fd = new FormData();
    fd.append('title', title);
    fd.append('content', content);
    fd.append('tags', JSON.stringify(tags));
    fd.append('color', color);
    fd.append('pinned', pinned);
    fd.append('keepAttachments', JSON.stringify(keepAttachments));
    files.forEach(f => fd.append('attachments', f));
    onSubmit(fd);
  };

  const isImage = (type) => type?.startsWith('image/');

  return (
    <form className="note-form" onSubmit={handleSubmit} style={{ '--note-color': color }}>
      <div className="form-top">
        <input
          className="form-title"
          placeholder="Note title..."
          value={title}
          onChange={e => setTitle(e.target.value)}
        />
        <button type="button" className={`pin-btn ${pinned ? 'pinned' : ''}`} onClick={() => setPinned(p => !p)} title="Pin note">
          <Pin size={16} strokeWidth={2} />
        </button>
      </div>

      <textarea
        className="form-content"
        placeholder="Write your note..."
        value={content}
        onChange={e => setContent(e.target.value)}
      />

      <div className="tags-input-wrap">
        <Tag size={13} className="tag-icon" />
        {tags.map(t => (
          <span key={t} className="tag-badge">
            #{t}
            <button type="button" onClick={() => removeTag(t)}><X size={10} /></button>
          </span>
        ))}
        <input
          placeholder="Add tag, press Enter..."
          value={tagInput}
          onChange={e => setTagInput(e.target.value)}
          onKeyDown={addTag}
          className="tag-input"
        />
      </div>

      <div className="color-row">
        <span className="color-label">Color</span>
        {COLORS.map(c => (
          <button
            key={c}
            type="button"
            className={`color-dot ${color === c ? 'selected' : ''}`}
            style={{ background: c }}
            onClick={() => setColor(c)}
          />
        ))}
      </div>

      {keepAttachments.length > 0 && (
        <div className="attachments-preview">
          {keepAttachments.map(a => (
            <div key={a.filename} className="attachment-chip">
              {isImage(a.mimetype)
                ? <img src={`http://localhost:5000/uploads/${a.filename}`} alt={a.originalname} />
                : <Paperclip size={14} />}
              <span className="att-name">{a.originalname}</span>
              <button type="button" onClick={() => removeKeptAttachment(a.filename)}><X size={11} /></button>
            </div>
          ))}
        </div>
      )}

      {files.length > 0 && (
        <div className="attachments-preview">
          {files.map((f, i) => (
            <div key={i} className="attachment-chip">
              {f.type.startsWith('image/')
                ? <img src={URL.createObjectURL(f)} alt={f.name} />
                : <Paperclip size={14} />}
              <span className="att-name">{f.name}</span>
              <button type="button" onClick={() => setFiles(files.filter((_, j) => j !== i))}><X size={11} /></button>
            </div>
          ))}
        </div>
      )}

      <div className="form-actions">
        <button type="button" className="btn-attach" onClick={() => fileRef.current.click()}>
          <Paperclip size={14} /> Attach file
        </button>
        <input ref={fileRef} type="file" multiple hidden onChange={e => setFiles(prev => [...prev, ...Array.from(e.target.files)])} />
        <div className="form-actions-right">
          {editNote && <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>}
          <button type="submit" className="btn btn-primary">
            {editNote ? 'Update Note' : 'Save Note'}
          </button>
        </div>
      </div>
    </form>
  );
}
