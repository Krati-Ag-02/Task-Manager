import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

// SVG presentation attributes (stroke/fill as JSX props) don't reliably
// resolve CSS custom properties the way inline style does, so charts need
// real resolved colors per theme instead of var(--...) strings.
const CHART_THEME = {
  light: { grid: "#e6e1f2", axis: "#6c6480", bar: "#6d5ef0", surface: "#ffffff", border: "#eae6f5" },
  dark: { grid: "#2a2438", axis: "#a89ec2", bar: "#9084ff", surface: "#181422", border: "#332c47" },
};

function toDateStr(ts) {
  if (!ts) return null;
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  return d.toISOString().split("T")[0];
}

function lastSevenDays(tasks) {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().split("T")[0];
    const label = d.toLocaleDateString(undefined, { weekday: "short" });
    const count = tasks.filter((t) => t.completed && toDateStr(t.completedAt) === key).length;
    days.push({ key, label, count });
  }
  return days;
}

const PRIORITY_COLORS = { high: "#e0554a", medium: "#d99b3f", low: "#4f9d6e" };

export default function Insights({ tasks, theme }) {
  const c = CHART_THEME[theme] || CHART_THEME.light;
  const trend = lastSevenDays(tasks);
  const open = tasks.filter((t) => !t.completed);
  const byPriority = ["high", "medium", "low"].map((p) => ({
    name: p,
    value: open.filter((t) => t.priority === p).length,
  })).filter((d) => d.value > 0);

  const tagCounts = {};
  tasks.forEach((t) => (t.tags || []).forEach((tag) => {
    tagCounts[tag] = (tagCounts[tag] || 0) + 1;
  }));
  const topTags = Object.entries(tagCounts).sort((a, b) => b[1] - a[1]).slice(0, 6);

  return (
    <div className="insights">
      <h2 className="section-title">Completed, last 7 days</h2>
      <div className="chart-card">
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={trend}>
            <CartesianGrid strokeDasharray="3 3" stroke={c.grid} />
            <XAxis dataKey="label" stroke={c.axis} fontSize={12} tickLine={false} />
            <YAxis allowDecimals={false} stroke={c.axis} fontSize={12} tickLine={false} />
            <Tooltip contentStyle={{ background: c.surface, border: `1px solid ${c.border}`, borderRadius: 10 }} />
            <Bar dataKey="count" fill={c.bar} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="insights-row">
        <div>
          <h2 className="section-title">Open tasks by priority</h2>
          <div className="chart-card">
            {byPriority.length === 0 ? (
              <p className="empty">No open tasks.</p>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={byPriority} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80}>
                    {byPriority.map((entry) => (
                      <Cell key={entry.name} fill={PRIORITY_COLORS[entry.name]} />
                    ))}
                  </Pie>
                  <Legend wrapperStyle={{ fontSize: 12, color: c.axis }} />
                  <Tooltip contentStyle={{ background: c.surface, border: `1px solid ${c.border}`, borderRadius: 10 }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div>
          <h2 className="section-title">Top tags</h2>
          <div className="chart-card tag-list">
            {topTags.length === 0 ? (
              <p className="empty">No tags used yet.</p>
            ) : (
              topTags.map(([tag, count]) => (
                <div key={tag} className="tag-stat-row">
                  <span className="tag-chip">{tag}</span>
                  <span className="meta">{count}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
