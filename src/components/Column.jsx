import TaskCard from "./TaskCard";

export default function Column({ id, label, tasks, onDrop, onDragStart, taskHandlers }) {
  return (
    <div
      className="column"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        const taskId = e.dataTransfer.getData("text/plain");
        onDrop(taskId, id);
      }}
    >
      <p className="column-header">
        {label} <span className="column-count">{tasks.length}</span>
      </p>

      <div className="column-body">
        {tasks.length === 0 ? (
          <p className="empty small">Drop a task here</p>
        ) : (
          tasks.map((task) => (
            <TaskCard key={task.id} task={task} onDragStart={onDragStart} {...taskHandlers} />
          ))
        )}
      </div>
    </div>
  );
}
