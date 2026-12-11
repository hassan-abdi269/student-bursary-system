import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from "recharts";
import Card from "../ui/Card";

const BAR_COLORS = ["#2563eb", "#3b82f6", "#60a5fa", "#93c5fd", "#bfdbfe"];

export default function ApplicationsByBursary({
  data = [],
  limit = 5,
  title = "Applications by Bursary",
  subtitle,
  actions,
  height = 300,
}) {
  const chartData = [...data]
    .map((d) => ({
      name: d.name || "Untitled",
      count: Number(d.count ?? d.value ?? 0),
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);

  const truncate = (s) => (s.length > 22 ? s.slice(0, 20) + "…" : s);

  if (!chartData.length) {
    return (
      <Card>
        <Card.Header actions={actions}>
          <Card.Title>{title}</Card.Title>
          {subtitle && <Card.Subtitle>{subtitle}</Card.Subtitle>}
        </Card.Header>
        <Card.Body>
          <div className="grid place-items-center text-sm text-slate-500" style={{ height }}>
            No data yet
          </div>
        </Card.Body>
      </Card>
    );
  }

  return (
    <Card>
      <Card.Header actions={actions}>
        <Card.Title>{title}</Card.Title>
        {subtitle && <Card.Subtitle>{subtitle}</Card.Subtitle>}
      </Card.Header>
      <Card.Body>
        <div style={{ width: "100%", height }}>
          <ResponsiveContainer>
            <BarChart
              data={chartData}
              layout="vertical"
              margin={{ top: 4, right: 24, left: 8, bottom: 4 }}
            >
              <CartesianGrid horizontal={false} stroke="#f1f5f9" />
              <XAxis
                type="number"
                allowDecimals={false}
                tick={{ fontSize: 11, fill: "#64748b" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="name"
                width={130}
                tick={{ fontSize: 11, fill: "#475569" }}
                axisLine={false}
                tickLine={false}
                tickFormatter={truncate}
              />
              <Tooltip
                cursor={{ fill: "#f8fafc" }}
                contentStyle={{
                  borderRadius: 12,
                  border: "1px solid #e2e8f0",
                  fontSize: 12,
                  boxShadow: "0 4px 16px rgba(15,23,42,0.08)",
                }}
                formatter={(v) => [`${v} applications`, "Count"]}
              />
              <Bar dataKey="count" radius={[0, 8, 8, 0]} barSize={20}>
                {chartData.map((_, idx) => (
                  <Cell key={idx} fill={BAR_COLORS[idx % BAR_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card.Body>
    </Card>
  );
}