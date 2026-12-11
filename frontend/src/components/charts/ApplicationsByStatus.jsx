import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend,
} from "recharts";
import Card from "../ui/Card";

const STATUS_COLORS = {
  pending: "#f59e0b",
  submitted: "#0ea5e9",
  under_review: "#0ea5e9",
  in_review: "#0ea5e9",
  approved: "#10b981",
  awarded: "#10b981",
  disbursed: "#059669",
  rejected: "#ef4444",
  declined: "#ef4444",
  withdrawn: "#94a3b8",
  draft: "#cbd5e1",
};

const STATUS_LABELS = {
  pending: "Pending",
  submitted: "Submitted",
  under_review: "Under Review",
  in_review: "In Review",
  approved: "Approved",
  awarded: "Awarded",
  disbursed: "Disbursed",
  rejected: "Rejected",
  declined: "Declined",
  withdrawn: "Withdrawn",
  draft: "Draft",
};

const labelFor = (key) =>
  STATUS_LABELS[key] || key.replace(/[_-]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

export default function ApplicationsByStatus({
  data = {},
  title = "Applications by Status",
  subtitle,
  actions,
  height = 280,
}) {
  const chartData = Object.entries(data)
    .filter(([, value]) => Number(value) > 0)
    .map(([key, value]) => ({
      key,
      name: labelFor(key),
      value: Number(value),
      color: STATUS_COLORS[key] || "#94a3b8",
    }));

  const total = chartData.reduce((sum, d) => sum + d.value, 0);

  if (!chartData.length) {
    return (
      <Card>
        <Card.Header actions={actions}>
          <Card.Title>{title}</Card.Title>
          {subtitle && <Card.Subtitle>{subtitle}</Card.Subtitle>}
        </Card.Header>
        <Card.Body>
          <div
            className="grid place-items-center text-sm text-slate-500"
            style={{ height }}
          >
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
        <div className="relative" style={{ width: "100%", height }}>
          <ResponsiveContainer>
            <PieChart>
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius="58%"
                outerRadius="82%"
                paddingAngle={2}
                stroke="#fff"
                strokeWidth={2}
              >
                {chartData.map((d) => (
                  <Cell key={d.key} fill={d.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value, name) => [
                  `${value} (${Math.round((value / total) * 100)}%)`,
                  name,
                ]}
                contentStyle={{
                  borderRadius: 12,
                  border: "1px solid #e2e8f0",
                  fontSize: 12,
                  boxShadow: "0 4px 16px rgba(15,23,42,0.08)",
                }}
              />
              <Legend
                verticalAlign="bottom"
                height={36}
                iconType="circle"
                iconSize={8}
                formatter={(value, entry) => (
                  <span className="text-xs text-slate-600">
                    {value}{" "}
                    <span className="text-slate-400">({entry.payload.value})</span>
                  </span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-semibold text-slate-900">{total}</span>
            <span className="text-xs text-slate-500">Total</span>
          </div>
        </div>
      </Card.Body>
    </Card>
  );
}