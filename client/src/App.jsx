import { useState, useEffect, useCallback } from 'react';
import { Search, X, Moon, Sun, Plus, Pin } from 'lucide-react';
import NoteForm from './components/NoteForm';
import NoteCard from './components/NoteCard';
import { getNotes, createNote, updateNote, deleteNote } from './api';

export default function App() {
  const [notes, setNotes] = useState([]);
  const [editNote, setEditNote] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');
  const [activeTag, setActiveTag] = useState('');
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('dark') === 'true');

  useEffect(() => {
    document.body.dataset.theme = darkMode ? 'dark' : 'light';
    localStorage.setItem('dark', darkMode);
  }, [darkMode]);

  const fetchNotes = useCallback(async () => {
    const params = {};
    if (search) params.search = search;
    if (activeTag) params.tag = activeTag;
    const { data } = await getNotes(params);
    setNotes(data);
  }, [search, activeTag]);

  useEffect(() => {
    const t = setTimeout(fetchNotes, 300);
    return () => clearTimeout(t);
  }, [fetchNotes]);

  const allTags = [...new Set(notes.flatMap(n => n.tags || []))];

  const handleSubmit = async (formData) => {
    if (editNote) {
      const { data } = await updateNote(editNote._id, formData);
      setNotes(prev => prev.map(n => n._id === data._id ? data : n));
      setEditNote(null);
    } else {
      const { data } = await createNote(formData);
      setNotes(prev => [data, ...prev]);
    }
    setShowForm(false);
  };

  const handleEdit = (note) => {
    setEditNote(note);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    await deleteNote(id);
    setNotes(prev => prev.filter(n => n._id !== id));
  };

  const handleCancel = () => {
    setEditNote(null);
    setShowForm(false);
  };

  const pinned = notes.filter(n => n.pinned);
  const others = notes.filter(n => !n.pinned);

  return (
    <div className="app">
      <header className="header">
        <div className="header-left">
          <div className="logo"><Pin size={20} strokeWidth={2.5} /></div>
          <h1>Notes</h1>
        </div>
        <div className="header-right">
          <button className="icon-btn" onClick={() => setDarkMode(d => !d)} title="Toggle theme">
            {darkMode ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <button className="btn-new" onClick={() => { setEditNote(null); setShowForm(true); }}>
            <Plus size={14} /> New Note
          </button>
        </div>
      </header>

      <div className="layout">
        {/* LEFT — notes list */}
        <aside className="notes-panel">
          <div className="panel-search">
            <Search size={14} className="search-icon" />
            <input
              placeholder="Search notes..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && (
              <button className="clear-search" onClick={() => setSearch('')}>
                <X size={13} />
              </button>
            )}
          </div>

          {allTags.length > 0 && (
            <div className="tag-filter">
              <button className={`tag-chip ${!activeTag ? 'active' : ''}`} onClick={() => setActiveTag('')}>All</button>
              {allTags.map(tag => (
                <button key={tag} className={`tag-chip ${activeTag === tag ? 'active' : ''}`} onClick={() => setActiveTag(t => t === tag ? '' : tag)}>
                  #{tag}
                </button>
              ))}
            </div>
          )}

          {notes.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon"><Pin size={40} strokeWidth={1} /></div>
              <p>No notes yet.<br />Click "New Note" to start.</p>
            </div>
          ) : (
            <>
              {pinned.length > 0 && (
                <section>
                  <div className="section-label"><Pin size={11} /> Pinned</div>
                  {pinned.map(note => (
                    <NoteCard
                      key={note._id}
                      note={note}
                      onEdit={handleEdit}
                      onDelete={handleDelete}
                      active={editNote?._id === note._id}
                    />
                  ))}
                </section>
              )}
              {others.length > 0 && (
                <section>
                  {pinned.length > 0 && <div className="section-label">Others</div>}
                  {others.map(note => (
                    <NoteCard
                      key={note._id}
                      note={note}
                      onEdit={handleEdit}
                      onDelete={handleDelete}
                      active={editNote?._id === note._id}
                    />
                  ))}
                </section>
              )}
            </>
          )}
        </aside>

        {/* RIGHT — form panel */}
        <main className="form-panel">
          {showForm ? (
            <NoteForm onSubmit={handleSubmit} editNote={editNote} onCancel={handleCancel} />
          ) : (
            <div className="form-placeholder">
              <div className="placeholder-icon"><Plus size={40} strokeWidth={1} /></div>
              <p>Select a note to edit or</p>
              <button className="btn-new" onClick={() => setShowForm(true)}>
                <Plus size={14} /> New Note
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
