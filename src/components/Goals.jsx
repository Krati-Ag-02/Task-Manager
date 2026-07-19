import { useState } from "react";
import { FiPlus, FiTrash2, FiTarget } from "react-icons/fi";
import { useGoals, goalProgress } from "../hooks/useGoals";

export default function Goals({ tasks }) {
  const { goals, loading, addGoal, deleteGoal } = useGoals();
  const [form, setForm] = useState({ title: "", targetDate: "", linkedTaskIds: [] });
  const [showForm, setShowForm] = useState(false);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    await addGoal(form);
    setForm({ title: "", targetDate: "", linkedTaskIds: [] });
    setShowForm(false);
  };

  const toggleLink = (taskId) => {
    setForm((f) => ({
      ...f,
      linkedTaskIds: f.linkedTaskIds.includes(taskId)
        ? f.linkedTaskIds.filter((id) => id !== taskId)
        : [...f.linkedTaskIds, taskId],
    }));
  };

  return (
    <div className="goals">
      {!showForm ? (
        <button className="primary-btn small" onClick={() => setShowForm(true)}><FiPlus /> New goal</button>
      ) : (
        <form className="goal-form" onSubmit={handleAdd}>
          <input
            placeholder="Goal title, e.g. Ship portfolio site"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            autoFocus
          />
          <input
            type="date"
            value={form.targetDate}
            onChange={(e) => setForm({ ...form, targetDate: e.target.value })}
          />

          <p className="modal-field-label">Link open tasks (progress tracks automatically)</p>
          <div className="link-task-list">
            {tasks.filter((t) => !t.completed).length === 0 ? (
              <p className="empty small">No open tasks to link yet.</p>
            ) : (
              tasks.filter((t) => !t.completed).map((t) => (
                <label key={t.id} className="link-task-row">
                  <input
                    type="checkbox"
                    checked={form.linkedTaskIds.includes(t.id)}
                    onChange={() => toggleLink(t.id)}
                  />
                  {t.title}
                </label>
              ))
            )}
          </div>

          <div className="modal-footer">
            <button type="button" className="ghost-btn" onClick={() => setShowForm(false)}>Cancel</button>
            <button type="submit" className="primary-btn">Create goal</button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="loading">Loading goals…</p>
      ) : goals.length === 0 ? (
        <p className="empty">No goals yet — link tasks together toward something bigger.</p>
      ) : (
        <div className="goal-list">
          {goals.map((g) => {
            const progress = goalProgress(g, tasks);
            return (
              <div key={g.id} className="goal-card">
                <div className="goal-card-header">
                  <FiTarget />
                  <div>
                    <p className="goal-title">{g.title}</p>
                    {g.targetDate && <p className="meta">Target {g.targetDate}</p>}
                  </div>
                  <button className="icon-btn" onClick={() => deleteGoal(g.id)} aria-label="Delete goal">
                    <FiTrash2 />
                  </button>
                </div>
                <div className="goal-progress-track">
                  <div className="goal-progress-fill" style={{ width: `${progress}%` }} />
                </div>
                <p className="meta">{progress}% · {g.linkedTaskIds.length} linked task{g.linkedTaskIds.length === 1 ? "" : "s"}</p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
