import { useState } from "react";
import { FiTrash2, FiEdit2, FiChevronDown, FiChevronUp, FiRepeat, FiCheckSquare, FiSquare } from "react-icons/fi";

export default function TaskCard({ task, toggleComplete, deleteTask, updateTask, onEdit, onDragStart }) {
  const [expanded, setExpanded] = useState(false);
  const subtasks = task.subtasks || [];
  const doneCount = subtasks.filter((s) => s.done).length;

  const toggleSubtask = (subId) => {
    const next = subtasks.map((s) => (s.id === subId ? { ...s, done: !s.done } : s));
    updateTask(task.id, { subtasks: next });
  };

  return (
    <div
      className={`card ${task.priority} ${task.completed ? "completed" : ""}`}
      draggable
      onDragStart={(e) => onDragStart(e, task)}
    >
      <div className="card-top">
        <button
          className={`check ${task.completed ? "checked" : ""}`}
          onClick={() => toggleComplete(task.id, task.completed)}
          aria-label={task.completed ? "Mark incomplete" : "Mark complete"}
        />
        <div className="card-content">
          <h3 className={task.completed ? "done" : ""}>{task.title}</h3>
          {task.description && <p>{task.description}</p>}

          <div className="card-meta-row">
            <span className={`badge badge-${task.priority}`}>{task.priority}</span>
            {task.dueDate && <span className="meta">{task.dueDate}</span>}
            {task.recurring && task.recurring !== "none" && (
              <span className="meta"><FiRepeat /> {task.recurring}</span>
            )}
            {subtasks.length > 0 && (
              <button className="meta subtask-toggle" onClick={() => setExpanded(!expanded)}>
                {doneCount}/{subtasks.length} subtasks {expanded ? <FiChevronUp /> : <FiChevronDown />}
              </button>
            )}
          </div>

          {task.tags?.length > 0 && (
            <div className="tag-row">
              {task.tags.map((tag) => (
                <span key={tag} className="tag-chip">{tag}</span>
              ))}
            </div>
          )}
        </div>

        <div className="actions">
          <button className="icon-btn" onClick={() => onEdit(task)} aria-label="Edit task">
            <FiEdit2 />
          </button>
          <button className="icon-btn" onClick={() => deleteTask(task.id)} aria-label="Delete task">
            <FiTrash2 />
          </button>
        </div>
      </div>

      {expanded && subtasks.length > 0 && (
        <div className="subtask-list">
          {subtasks.map((s) => (
            <button key={s.id} className="subtask-row" onClick={() => toggleSubtask(s.id)}>
              {s.done ? <FiCheckSquare /> : <FiSquare />}
              <span className={s.done ? "done" : ""}>{s.title}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
