import { FiGrid, FiTrello, FiCalendar, FiBarChart2, FiZap, FiTarget, FiClock, FiFileText } from "react-icons/fi";

const GROUPS = [
  {
    label: "Plan",
    items: [
      { id: "overview", label: "Overview", icon: FiGrid },
      { id: "board", label: "Board", icon: FiTrello },
      { id: "calendar", label: "Calendar", icon: FiCalendar },
      { id: "insights", label: "Insights", icon: FiBarChart2 },
    ],
  },
  {
    label: "Grow",
    items: [
      { id: "habits", label: "Habits", icon: FiZap },
      { id: "goals", label: "Goals", icon: FiTarget },
      { id: "focus", label: "Focus", icon: FiClock },
      { id: "notes", label: "Notes", icon: FiFileText },
    ],
  },
];

export default function Sidebar({ view, setView }) {
  return (
    <aside className="sidebar">
      <p className="sidebar-wordmark">Planara</p>
      {GROUPS.map((group) => (
        <div key={group.label} className="nav-group">
          <p className="nav-group-label">{group.label}</p>
          <nav>
            {group.items.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                className={`nav-item ${view === id ? "active" : ""}`}
                onClick={() => setView(id)}
              >
                <Icon /> {label}
              </button>
            ))}
          </nav>
        </div>
      ))}
    </aside>
  );
}
