import { FiCircle, FiCheckCircle } from "react-icons/fi";

function toDateStr(ts) {
  if (!ts) return null;
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  return d.toISOString().split("T")[0];
}

function computeStreak(tasks) {
  const completedDates = new Set(
    tasks.filter((t) => t.completed && t.completedAt).map((t) => toDateStr(t.completedAt))
  );
  let streak = 0;
  const cursor = new Date();
  // Allow today to be "in progress" without breaking the streak.
  if (!completedDates.has(cursor.toISOString().split("T")[0])) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (completedDates.has(cursor.toISOString().split("T")[0])) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export default function Overview({ tasks, toggleComplete, onOpenTask }) {
  const today = new Date().toISOString().split("T")[0];
  const open = tasks.filter((t) => !t.completed);
  const dueToday = open.filter((t) => t.dueDate === today);
  const completed = tasks.filter((t) => t.completed);
  const rate = tasks.length ? Math.round((completed.length / tasks.length) * 100) : 0;
  const streak = computeStreak(tasks);

  const ringOffset = 100 - rate;

  return (
    <div className="overview">
      <div className="metric-grid">
        <div className="metric-card">
          <p className="metric-label">Open tasks</p>
          <p className="metric-value">{open.length}</p>
        </div>
        <div className="metric-card">
          <p className="metric-label">Due today</p>
          <p className="metric-value">{dueToday.length}</p>
        </div>
        <div className="metric-card">
          <p className="metric-label">Completed</p>
          <p className="metric-value">{completed.length}</p>
        </div>
        <div className="metric-card ring-card">
          <svg viewBox="0 0 36 36" className="ring">
            <circle cx="18" cy="18" r="15.5" className="ring-track" />
            <circle
              cx="18"
              cy="18"
              r="15.5"
              className="ring-fill"
              strokeDasharray={`${rate} ${ringOffset}`}
            />
          </svg>
          <div>
            <p className="metric-value">{rate}%</p>
            <p className="metric-label">Completion</p>
          </div>
        </div>
      </div>

      <div className="streak-bar">
        <span className="streak-count">{streak}</span> day streak — keep tasks moving to build it up.
      </div>

      <h2 className="section-title">Due today</h2>
      {dueToday.length === 0 ? (
        <p className="empty">Nothing due today.</p>
      ) : (
        <div className="quick-list">
          {dueToday.map((t) => (
            <div key={t.id} className="quick-row" onClick={() => onOpenTask(t)}>
              <button
                className="quick-check"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleComplete(t.id, t.completed);
                }}
                aria-label="Toggle complete"
              >
                {t.completed ? <FiCheckCircle /> : <FiCircle />}
              </button>
              <span className={t.completed ? "done" : ""}>{t.title}</span>
              <span className={`badge badge-${t.priority}`}>{t.priority}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
