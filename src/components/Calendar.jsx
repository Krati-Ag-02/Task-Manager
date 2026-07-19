import { useState } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

function buildMonthGrid(year, month) {
  const first = new Date(year, month, 1);
  const startOffset = first.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  return cells;
}

export default function Calendar({ tasks, onOpenTask }) {
  const [cursor, setCursor] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const cells = buildMonthGrid(year, month);
  const monthLabel = cursor.toLocaleDateString(undefined, { month: "long", year: "numeric" });
  const todayStr = new Date().toISOString().split("T")[0];

  const dateStr = (day) => `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

  const tasksByDate = (day) => tasks.filter((t) => t.dueDate === dateStr(day));

  const changeMonth = (delta) => {
    setCursor(new Date(year, month + delta, 1));
    setSelectedDate(null);
  };

  const selectedTasks = selectedDate ? tasks.filter((t) => t.dueDate === selectedDate) : [];

  return (
    <div className="calendar-view">
      <div className="calendar-header">
        <button className="icon-btn" onClick={() => changeMonth(-1)} aria-label="Previous month"><FiChevronLeft /></button>
        <p className="calendar-month-label">{monthLabel}</p>
        <button className="icon-btn" onClick={() => changeMonth(1)} aria-label="Next month"><FiChevronRight /></button>
      </div>

      <div className="calendar-grid">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
          <div key={d} className="calendar-weekday">{d}</div>
        ))}
        {cells.map((day, i) => {
          if (!day) return <div key={i} className="calendar-cell empty-cell" />;
          const ds = dateStr(day);
          const dayTasks = tasksByDate(day);
          return (
            <button
              key={i}
              className={`calendar-cell ${ds === todayStr ? "is-today" : ""} ${ds === selectedDate ? "is-selected" : ""}`}
              onClick={() => setSelectedDate(ds)}
            >
              <span className="calendar-day-num">{day}</span>
              {dayTasks.length > 0 && (
                <span className="calendar-dots">
                  {dayTasks.slice(0, 3).map((t) => (
                    <span key={t.id} className={`calendar-dot dot-${t.priority}`} />
                  ))}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {selectedDate && (
        <div className="calendar-day-panel">
          <h2 className="section-title">{selectedDate}</h2>
          {selectedTasks.length === 0 ? (
            <p className="empty">Nothing due this day.</p>
          ) : (
            <div className="quick-list">
              {selectedTasks.map((t) => (
                <div key={t.id} className="quick-row" onClick={() => onOpenTask(t)}>
                  <span className={t.completed ? "done" : ""}>{t.title}</span>
                  <span className={`badge badge-${t.priority}`}>{t.priority}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
