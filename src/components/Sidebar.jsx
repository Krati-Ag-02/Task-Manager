import { FiGrid, FiTrello, FiBarChart2 } from "react-icons/fi";

const NAV = [
  { id: "overview", label: "Overview", icon: FiGrid },
  { id: "board", label: "Board", icon: FiTrello },
  { id: "insights", label: "Insights", icon: FiBarChart2 },
];

export default function Sidebar({ view, setView }) {
  return (
    <aside className="sidebar">
      <p className="sidebar-wordmark">Planara</p>
      <nav>
        {NAV.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            className={`nav-item ${view === id ? "active" : ""}`}
            onClick={() => setView(id)}
          >
            <Icon /> {label}
          </button>
        ))}
      </nav>
    </aside>
  );
}
