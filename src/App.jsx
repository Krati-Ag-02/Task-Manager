import { useRef, useState } from "react";
import Sidebar from "./components/Sidebar";
import TopBar from "./components/TopBar";
import Overview from "./components/Overview";
import Board from "./components/Board";
import Calendar from "./components/Calendar";
import Insights from "./components/Insights";
import Habits from "./components/Habits";
import Goals from "./components/Goals";
import Focus from "./components/Focus";
import Notes from "./components/Notes";
import TaskModal from "./components/TaskModal";
import Login from "./components/Login";
import { useAuth } from "./contexts/AuthContext";
import { useTasks } from "./hooks/useTasks";
import { useKeyboardShortcuts } from "./hooks/useKeyboardShortcuts";

export default function App() {
  const { currentUser, authLoading } = useAuth();
  const { tasks, loading, error, addTask, updateTask, toggleComplete, deleteTask } = useTasks();

  const [theme, setTheme] = useState(() => localStorage.getItem("planara-theme") || "light");
  const [view, setView] = useState("overview");
  const [search, setSearch] = useState("");
  const [modalTask, setModalTask] = useState(undefined); // undefined = closed, null = new, object = editing
  const searchRef = useRef(null);

  const changeTheme = (next) => {
    setTheme(next);
    localStorage.setItem("planara-theme", next);
  };

  useKeyboardShortcuts({
    onNewTask: () => setModalTask(null),
    onFocusSearch: () => searchRef.current?.focus(),
    onEscape: () => setModalTask(undefined),
  });

  if (authLoading) {
    return <div className={`app theme-${theme}`}><p className="loading">Loading Planara…</p></div>;
  }

  if (!currentUser) {
    return (
      <div className={`app theme-${theme}`}>
        <Login />
      </div>
    );
  }

  const saveTask = async (data) => {
    if (modalTask && modalTask.id) {
      await updateTask(modalTask.id, data);
    } else {
      await addTask(data);
    }
  };

  return (
    <div className={`app theme-${theme}`}>
      <Sidebar view={view} setView={setView} />

      <main className="main">
        <TopBar
          ref={searchRef}
          search={search}
          setSearch={setSearch}
          onNewTask={() => setModalTask(null)}
          theme={theme}
          setTheme={changeTheme}
        />

        <div className="view-body">
          {error && <p className="error-banner">{error}</p>}

          {loading ? (
            <p className="loading">Loading your plan…</p>
          ) : view === "overview" ? (
            <Overview tasks={tasks} toggleComplete={toggleComplete} onOpenTask={(t) => setModalTask(t)} />
          ) : view === "board" ? (
            <Board
              tasks={tasks}
              search={search}
              updateTask={updateTask}
              toggleComplete={toggleComplete}
              deleteTask={deleteTask}
              onEdit={(t) => setModalTask(t)}
            />
          ) : view === "calendar" ? (
            <Calendar tasks={tasks} onOpenTask={(t) => setModalTask(t)} />
          ) : view === "insights" ? (
            <Insights tasks={tasks} theme={theme} />
          ) : view === "habits" ? (
            <Habits />
          ) : view === "goals" ? (
            <Goals tasks={tasks} />
          ) : view === "focus" ? (
            <Focus tasks={tasks} />
          ) : (
            <Notes />
          )}
        </div>
      </main>

      {modalTask !== undefined && (
        <TaskModal task={modalTask} onSave={saveTask} onClose={() => setModalTask(undefined)} />
      )}
    </div>
  );
}
