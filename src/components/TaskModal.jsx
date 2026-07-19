import { useState } from "react";
import { FiX, FiPlus, FiTrash2 } from "react-icons/fi";

const EMPTY = {
  title: "",
  description: "",
  priority: "low",
  dueDate: "",
  tags: [],
  subtasks: [],
  recurring: "none",
};

let subtaskSeq = 0;

export default function TaskModal({ task, onSave, onClose }) {
  const [form, setForm] = useState(task ? { ...EMPTY, ...task } : EMPTY);
  const [tagInput, setTagInput] = useState("");
  const [subtaskInput, setSubtaskInput] = useState("");
  const [saving, setSaving] = useState(false);

  const addTag = () => {
    const t = tagInput.trim();
    if (t && !form.tags.includes(t)) {
      setForm({ ...form, tags: [...form.tags, t] });
    }
    setTagInput("");
  };

  const removeTag = (t) => setForm({ ...form, tags: form.tags.filter((x) => x !== t) });

  const addSubtask = () => {
    const title = subtaskInput.trim();
    if (!title) return;
    subtaskSeq += 1;
    setForm({
      ...form,
      subtasks: [...form.subtasks, { id: `s${Date.now()}-${subtaskSeq}`, title, done: false }],
    });
    setSubtaskInput("");
  };

  const removeSubtask = (id) =>
    setForm({ ...form, subtasks: form.subtasks.filter((s) => s.id !== id) });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);
    try {
      await onSave(form);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
        <div className="modal-header">
          <h2>{task ? "Edit task" : "New task"}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <FiX />
          </button>
        </div>

        <input
          className="modal-title-input"
          placeholder="What needs doing?"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          autoFocus
          required
        />

        <textarea
          placeholder="Add a note (optional)"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          rows={2}
        />

        <div className="modal-row">
          <label>
            Due date
            <input
              type="date"
              value={form.dueDate}
              onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
            />
          </label>
          <label>
            Priority
            <select
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </label>
          <label>
            Repeats
            <select
              value={form.recurring}
              onChange={(e) => setForm({ ...form, recurring: e.target.value })}
            >
              <option value="none">Never</option>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
            </select>
          </label>
        </div>

        <div className="modal-field">
          <p className="modal-field-label">Tags</p>
          <div className="tag-row editable">
            {form.tags.map((t) => (
              <span key={t} className="tag-chip">
                {t}
                <button type="button" onClick={() => removeTag(t)} aria-label={`Remove tag ${t}`}>
                  <FiX />
                </button>
              </span>
            ))}
            <input
              className="tag-input"
              placeholder="Add tag, press Enter"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addTag();
                }
              }}
            />
          </div>
        </div>

        <div className="modal-field">
          <p className="modal-field-label">Subtasks</p>
          {form.subtasks.map((s) => (
            <div key={s.id} className="subtask-edit-row">
              <span>{s.title}</span>
              <button type="button" className="icon-btn" onClick={() => removeSubtask(s.id)} aria-label="Remove subtask">
                <FiTrash2 />
              </button>
            </div>
          ))}
          <div className="subtask-add-row">
            <input
              placeholder="Add a subtask, press Enter"
              value={subtaskInput}
              onChange={(e) => setSubtaskInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addSubtask();
                }
              }}
            />
            <button type="button" className="icon-btn" onClick={addSubtask} aria-label="Add subtask">
              <FiPlus />
            </button>
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="ghost-btn" onClick={onClose}>Cancel</button>
          <button type="submit" className="primary-btn" disabled={saving}>
            {saving ? "Saving…" : task ? "Save changes" : "Add task"}
          </button>
        </div>
      </form>
    </div>
  );
}
