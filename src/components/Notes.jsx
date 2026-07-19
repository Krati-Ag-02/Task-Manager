import { useEffect, useState } from "react";
import { FiPlus, FiTrash2 } from "react-icons/fi";
import { useNotes } from "../hooks/useNotes";

export default function Notes() {
  const { notes, loading, addNote, updateNote, deleteNote } = useNotes();
  const [selectedId, setSelectedId] = useState(null);
  const [draft, setDraft] = useState({ title: "", content: "" });

  const selected = notes.find((n) => n.id === selectedId);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing the draft editor to whichever note the user selected is intentional
    if (selected) setDraft({ title: selected.title, content: selected.content });
  }, [selectedId]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleNew = async () => {
    const id = await addNote("Untitled note");
    setSelectedId(id);
  };

  const handleBlurSave = () => {
    if (!selected) return;
    if (draft.title !== selected.title || draft.content !== selected.content) {
      updateNote(selected.id, draft);
    }
  };

  const handleDelete = (id) => {
    deleteNote(id);
    if (selectedId === id) setSelectedId(null);
  };

  return (
    <div className="notes">
      <div className="notes-list">
        <button className="primary-btn small full-width" onClick={handleNew}><FiPlus /> New note</button>
        {loading ? (
          <p className="loading">Loading notes…</p>
        ) : notes.length === 0 ? (
          <p className="empty small">No notes yet.</p>
        ) : (
          notes.map((n) => (
            <div
              key={n.id}
              className={`note-list-item ${selectedId === n.id ? "active" : ""}`}
              onClick={() => setSelectedId(n.id)}
            >
              <span>{n.title || "Untitled"}</span>
              <button
                className="icon-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDelete(n.id);
                }}
                aria-label="Delete note"
              >
                <FiTrash2 />
              </button>
            </div>
          ))
        )}
      </div>

      <div className="note-editor">
        {!selected ? (
          <p className="empty">Select a note, or create a new one.</p>
        ) : (
          <>
            <input
              className="note-title-input"
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              onBlur={handleBlurSave}
              placeholder="Note title"
            />
            <textarea
              className="note-content-input"
              value={draft.content}
              onChange={(e) => setDraft({ ...draft, content: e.target.value })}
              onBlur={handleBlurSave}
              placeholder="Write freely…"
            />
          </>
        )}
      </div>
    </div>
  );
}
