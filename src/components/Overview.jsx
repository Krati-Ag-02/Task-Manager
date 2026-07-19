import { FiCircle, FiCheckCircle, FiZap, FiTarget } from "react-icons/fi";
import { useHabits, habitStreak } from "../hooks/useHabits";
import { useGoals, goalProgress } from "../hooks/useGoals";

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
  const { habits, toggleToday } = useHabits();
  const { goals } = useGoals();
  const todayHabitStr = new Date().toISOString().split("T")[0];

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

      <div className="overview-split">
        <div>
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

        <div>
          <h2 className="section-title">Habits today</h2>
          {habits.length === 0 ? (
            <p className="empty">No habits tracked yet.</p>
          ) : (
            <div className="quick-list">
              {habits.slice(0, 5).map((h) => {
                const done = h.completions.includes(todayHabitStr);
                return (
                  <div key={h.id} className="quick-row" onClick={() => toggleToday(h)}>
                    <button className="quick-check" aria-label="Toggle habit">
                      {done ? <FiCheckCircle /> : <FiCircle />}
                    </button>
                    <span className={done ? "done" : ""}>{h.title}</span>
                    <span className="meta"><FiZap /> {habitStreak(h)}</span>
                  </div>
                );
              })}
            </div>
          )}

          {goals.length > 0 && (
            <>
              <h2 className="section-title">Goals</h2>
              <div className="quick-list">
                {goals.slice(0, 3).map((g) => (
                  <div key={g.id} className="quick-row" style={{ cursor: "default" }}>
                    <FiTarget />
                    <span>{g.title}</span>
                    <span className="meta">{goalProgress(g, tasks)}%</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
