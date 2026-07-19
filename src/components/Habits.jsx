import { useState } from "react";
import { FiPlus, FiTrash2, FiZap } from "react-icons/fi";
import { useHabits, habitStreak } from "../hooks/useHabits";

function last7Days() {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().split("T")[0]);
  }
  return days;
}

export default function Habits() {
  const { habits, loading, addHabit, toggleToday, deleteHabit } = useHabits();
  const [title, setTitle] = useState("");
  const days = last7Days();
  const today = days[6];

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    await addHabit(title.trim());
    setTitle("");
  };

  return (
    <div className="habits">
      <form className="inline-add-form" onSubmit={handleAdd}>
        <input placeholder="New habit, e.g. Read 20 minutes" value={title} onChange={(e) => setTitle(e.target.value)} />
        <button type="submit" className="primary-btn small"><FiPlus /> Add</button>
      </form>

      {loading ? (
        <p className="loading">Loading habits…</p>
      ) : habits.length === 0 ? (
        <p className="empty">No habits yet — add one above to start a streak.</p>
      ) : (
        <div className="habit-list">
          {habits.map((h) => (
            <div key={h.id} className="habit-row">
              <div className="habit-info">
                <p className="habit-title">{h.title}</p>
                <p className="habit-streak"><FiZap /> {habitStreak(h)} day streak</p>
              </div>

              <div className="habit-days">
                {days.map((d) => {
                  const done = h.completions.includes(d);
                  const isToday = d === today;
                  return (
                    <button
                      key={d}
                      className={`habit-dot ${done ? "done" : ""} ${isToday ? "today" : ""}`}
                      onClick={() => isToday && toggleToday(h)}
                      disabled={!isToday}
                      title={d}
                    />
                  );
                })}
              </div>

              <button className="icon-btn" onClick={() => deleteHabit(h.id)} aria-label="Delete habit">
                <FiTrash2 />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
