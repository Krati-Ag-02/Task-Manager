import { useEffect, useRef, useState } from "react";
import { FiPlay, FiPause, FiRotateCcw } from "react-icons/fi";
import { useFocusSessions } from "../hooks/useFocusSessions";

const DURATIONS = { Focus: 25, "Short break": 5, "Long break": 15 };

export default function Focus({ tasks }) {
  const { sessions, logSession } = useFocusSessions();
  const [mode, setMode] = useState("Focus");
  const [taskId, setTaskId] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(DURATIONS.Focus * 60);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- resetting the timer when the user switches modes is intentional
    setSecondsLeft(DURATIONS[mode] * 60);
    setRunning(false);
  }, [mode]);

  useEffect(() => {
    if (!running) {
      clearInterval(intervalRef.current);
      return;
    }
    intervalRef.current = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(intervalRef.current);
          setRunning(false);
          if (mode === "Focus") {
            const task = tasks.find((t) => t.id === taskId);
            logSession(task?.title, DURATIONS.Focus);
          }
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, [running, mode, taskId, tasks, logSession]);

  const reset = () => {
    setRunning(false);
    setSecondsLeft(DURATIONS[mode] * 60);
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");
  const total = DURATIONS[mode] * 60;
  const progress = ((total - secondsLeft) / total) * 100;

  const todaySessions = sessions.filter((s) => {
    const d = s.completedAt?.toDate ? s.completedAt.toDate() : null;
    if (!d) return false;
    return d.toISOString().split("T")[0] === new Date().toISOString().split("T")[0];
  });

  return (
    <div className="focus-view">
      <div className="focus-modes">
        {Object.keys(DURATIONS).map((m) => (
          <button key={m} className={`focus-mode-btn ${mode === m ? "active" : ""}`} onClick={() => setMode(m)}>
            {m}
          </button>
        ))}
      </div>

      <div className="focus-ring-wrap">
        <svg viewBox="0 0 100 100" className="focus-ring">
          <circle cx="50" cy="50" r="44" className="focus-ring-track" />
          <circle
            cx="50" cy="50" r="44"
            className="focus-ring-fill"
            strokeDasharray={`${progress * 2.76} 276`}
          />
        </svg>
        <div className="focus-time">{mins}:{secs}</div>
      </div>

      {mode === "Focus" && (
        <select className="focus-task-select" value={taskId} onChange={(e) => setTaskId(e.target.value)}>
          <option value="">No task selected</option>
          {tasks.filter((t) => !t.completed).map((t) => (
            <option key={t.id} value={t.id}>{t.title}</option>
          ))}
        </select>
      )}

      <div className="focus-controls">
        <button className="primary-btn" onClick={() => setRunning((r) => !r)}>
          {running ? <><FiPause /> Pause</> : <><FiPlay /> Start</>}
        </button>
        <button className="ghost-btn" onClick={reset}><FiRotateCcw /> Reset</button>
      </div>

      <h2 className="section-title">Today's sessions ({todaySessions.length})</h2>
      {todaySessions.length === 0 ? (
        <p className="empty">No focus sessions logged yet today.</p>
      ) : (
        <div className="quick-list">
          {todaySessions.map((s) => (
            <div key={s.id} className="quick-row" style={{ cursor: "default" }}>
              <span>{s.taskTitle}</span>
              <span className="meta">{s.minutes} min</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
