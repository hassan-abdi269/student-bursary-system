import { useMemo, useState } from "react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import Card from "../ui/Card";

const RANGES = [
  { key: "daily", label: "Daily" },
  { key: "weekly", label: "Weekly" },
  { key: "monthly", label: "Monthly" },
];

export default function RegistrationTrend({
  data = [],
  title = "Registration Trend",
  subtitle,
  actions,
  height = 300,
  defaultRange = "daily",
  color = "#2563eb",
}) {
  const [range, setRange] = useState(defaultRange);

  const chartData = useMemo(() => aggregate(data, range), [data, range]);

  const rangeToggle = (
    <div className="inline-flex rounded-lg bg-slate-100 p-0.5">
      {RANGES.map((r) => (
        <button
          key={r.key}
          onClick={() => setRange(r.key)}
          className={[
            "px-2.5 py-1 text-xs font-medium rounded-md transition",
            range === r.key
              ? "bg-white text-slate-900 shadow-sm"
              : "text-slate-500 hover:text-slate-700",
          ].join(" ")}
        >
          {r.label}
        </button>
      ))}
    </div>
  );

  return (
    <Card>
      <Card.Header actions={<>{rangeToggle}{actions}</>}>
        <Card.Title>{title}</Card.Title>
        {subtitle && <Card.Subtitle>{subtitle}</Card.Subtitle>}
      </Card.Header>
      <Card.Body>
        {chartData.length === 0 ? (
          <div className="grid place-items-center text-sm text-slate-500" style={{ height }}>
            No data yet
          </div>
        ) : (
          <div style={{ width: "100%", height }}>
            <ResponsiveContainer>
              <AreaChart
                data={chartData}
                margin={{ top: 8, right: 16, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="regTrendFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={color} stopOpacity={0.25} />
                    <stop offset="100%" stopColor={color} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#f1f5f9" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: "#64748b" }}
                  axisLine={false}
                  tickLine={false}
                  interval="preserveStartEnd"
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: "#64748b" }}
                  axisLine={false}
                  tickLine={false}
                  width={28}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid #e2e8f0",
                    fontSize: 12,
                    boxShadow: "0 4px 16px rgba(15,23,42,0.08)",
                  }}
                  formatter={(v) => [`${v} registrations`, "Count"]}
                />
                <Area
                  type="monotone"
                  dataKey="count"
                  stroke={color}
                  strokeWidth={2}
                  fill="url(#regTrendFill)"
                  dot={{ r: 2, strokeWidth: 0, fill: color }}
                  activeDot={{ r: 4 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card.Body>
    </Card>
  );
}

function aggregate(data, range) {
  if (!data?.length) return [];

  const points = data
    .map((d) => {
      const date = new Date(d.date);
      const count = Number(d.count ?? d.value ?? 0);
      return Number.isNaN(date.getTime()) ? null : { date, count };
    })
    .filter(Boolean)
    .sort((a, b) => a.date - b.date);

  if (!points.length) return [];

  if (range === "daily") {
    return points.map((p) => ({
      label: p.date.toLocaleDateString(undefined, { month: "short", day: "numeric" }),
      count: p.count,
    }));
  }

  if (range === "weekly") {
    const buckets = new Map();
    points.forEach(({ date, count }) => {
      const start = startOfWeek(date);
      const key = start.toISOString().slice(0, 10);
      buckets.set(key, (buckets.get(key) || 0) + count);
    });
    return [...buckets.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, count]) => ({
        label: new Date(key).toLocaleDateString(undefined, {
          month: "short",
          day: "numeric",
        }),
        count,
      }));
  }

  const buckets = new Map();
  points.forEach(({ date, count }) => {
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    buckets.set(key, (buckets.get(key) || 0) + count);
  });
  return [...buckets.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, count]) => ({
      label: new Date(`${key}-01`).toLocaleDateString(undefined, {
        month: "short",
        year: "2-digit",
      }),
      count,
    }));
}

function startOfWeek(date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = (day + 6) % 7;
  d.setDate(d.getDate() - diff);
  d.setHours(0, 0, 0, 0);
  return d;
}