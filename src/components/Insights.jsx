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

export default function Insights({ tasks }) {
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
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="label" stroke="var(--ink-soft)" fontSize={12} />
            <YAxis allowDecimals={false} stroke="var(--ink-soft)" fontSize={12} />
            <Tooltip contentStyle={{ background: "var(--surface)", border: "1px solid var(--border)" }} />
            <Bar dataKey="count" fill="var(--accent-2)" radius={[4, 4, 0, 0]} />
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
                  <Legend />
                  <Tooltip contentStyle={{ background: "var(--surface)", border: "1px solid var(--border)" }} />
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
