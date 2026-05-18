import { useState } from 'react';
import { Pin, Pencil, Trash2, Paperclip } from 'lucide-react';

export default function NoteCard({ note, onEdit, onDelete, active }) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const date = new Date(note.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <div
      className={`note-card ${active ? 'note-card--active' : ''}`}
      style={{ '--card-color': note.color || '#ffffff' }}
      onClick={() => onEdit(note)}
    >
      {/* color accent bar */}
      <span className="card-accent" />

      <div className="card-main">
        <div className="card-top">
          <h3 className="card-title">
            {note.pinned && <Pin size={11} className="card-pin-icon" />}
            {note.title}
          </h3>
          <div className="card-actions" onClick={e => e.stopPropagation()}>
            {confirmDelete ? (
              <>
                <button className="btn btn-danger" onClick={() => onDelete(note._id)}>Delete</button>
                <button className="btn btn-ghost" onClick={() => setConfirmDelete(false)}>Cancel</button>
              </>
            ) : (
              <>
                <button className="btn btn-icon" onClick={() => onEdit(note)} title="Edit">
                  <Pencil size={14} />
                </button>
                <button className="btn btn-icon btn-icon-danger" onClick={() => setConfirmDelete(true)} title="Delete">
                  <Trash2 size={14} />
                </button>
              </>
            )}
          </div>
        </div>

        <p className="card-content">{note.content}</p>

        <div className="card-footer">
          <span className="card-date">{date}</span>
          <div className="card-meta">
            {note.attachments?.length > 0 && (
              <span className="card-meta-item"><Paperclip size={11} /> {note.attachments.length}</span>
            )}
            {note.tags?.map(t => (
              <span key={t} className="tag-badge">#{t}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
