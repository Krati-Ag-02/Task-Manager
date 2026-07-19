import Column from "./Column";
import TaskCard from "./TaskCard";

const COLUMNS = [
  { id: "today", label: "Today" },
  { id: "priority", label: "Priority" },
  { id: "backlog", label: "Backlog" },
  { id: "done", label: "Done" },
];

function getColumn(task, today) {
  if (task.completed) return "done";
  if (task.dueDate === today) return "today";
  if (task.priority === "high") return "priority";
  return "backlog";
}

export default function Board({ tasks, search, updateTask, toggleComplete, deleteTask, onEdit }) {
  const today = new Date().toISOString().split("T")[0];
  const taskHandlers = { updateTask, toggleComplete, deleteTask, onEdit };

  const onDragStart = (e, task) => {
    e.dataTransfer.setData("text/plain", task.id);
  };

  const onDrop = async (taskId, targetColumn) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;
    const currentColumn = getColumn(task, today);
    if (currentColumn === targetColumn) return;

    if (targetColumn === "done") {
      if (!task.completed) await toggleComplete(task.id, false);
      return;
    }

    const fields = { completed: false };
    if (targetColumn === "today") fields.dueDate = today;
    if (targetColumn === "priority") fields.priority = "high";
    if (targetColumn === "backlog") {
      fields.priority = task.priority === "high" ? "medium" : task.priority;
      if (task.dueDate === today) fields.dueDate = "";
    }
    await updateTask(task.id, fields);
  };

  if (search.trim()) {
    const term = search.trim().toLowerCase();
    const results = tasks.filter((t) => {
      const inTitle = t.title.toLowerCase().includes(term);
      const inDesc = (t.description || "").toLowerCase().includes(term);
      const inTags = (t.tags || []).some((tag) => tag.toLowerCase().includes(term));
      return inTitle || inDesc || inTags;
    });

    return (
      <div className="search-results">
        <p className="column-header">Search results <span className="column-count">{results.length}</span></p>
        {results.length === 0 ? (
          <p className="empty">No tasks match "{search}".</p>
        ) : (
          <div className="column-body flat">
            {results.map((task) => (
              <TaskCard key={task.id} task={task} onDragStart={onDragStart} {...taskHandlers} />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="board">
      {COLUMNS.map((col) => (
        <Column
          key={col.id}
          id={col.id}
          label={col.label}
          tasks={tasks.filter((t) => getColumn(t, today) === col.id)}
          onDrop={onDrop}
          onDragStart={onDragStart}
          taskHandlers={taskHandlers}
        />
      ))}
    </div>
  );
}
