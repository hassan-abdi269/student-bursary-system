import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Users, Wallet, ClipboardList, CheckCircle2, XCircle, Clock,
  TrendingUp, TrendingDown, ArrowUpRight, AlertCircle, Activity,
} from "lucide-react";
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, AreaChart, Area,
} from "recharts";
import { api } from "../../App";

const PIE_COLORS = {
  Submitted: "#2f63f6",
  "Under Review": "#f59e0b",
  "Additional Information Required": "#eab308",
  Approved: "#16a34a",
  Rejected: "#dc2626",
};

const STATUS_BADGE = {
  Submitted: "badge-blue",
  "Under Review": "badge-amber",
  "Additional Information Required": "badge-yellow",
  Approved: "badge-green",
  Rejected: "badge-red",
};

/* ---------- KPI card with delta + sparkline ---------- */
function KpiCard({ icon: Icon, label, value, delta, tone = "brand", sub }) {
  const tones = {
    brand: { bg: "bg-brand-50", fg: "text-brand-600", ring: "ring-brand-100" },
    green: { bg: "bg-green-50", fg: "text-green-600", ring: "ring-green-100" },
    amber: { bg: "bg-amber-50", fg: "text-amber-600", ring: "ring-amber-100" },
    red: { bg: "bg-red-50", fg: "text-red-600", ring: "ring-red-100" },
    slate: { bg: "bg-slate-100", fg: "text-slate-600", ring: "ring-slate-100" },
  }[tone];

  const positive = delta != null && delta >= 0;

  return (
    <div className="card p-5">
      <div className="flex items-start justify-between">
        <div className={`h-11 w-11 rounded-xl grid place-items-center ${tones.bg} ${tones.fg}`}>
          <Icon className="h-5 w-5" />
        </div>
        {delta != null && (
          <span
            className={[
              "inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full",
              positive ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700",
            ].join(" ")}
          >
            {positive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
            {Math.abs(delta)}%
          </span>
        )}
      </div>
      <div className="mt-4">
        <div className="text-2xl font-bold text-slate-900 tabular-nums">{value}</div>
        <div className="text-xs text-slate-500 mt-0.5">{label}</div>
        {sub && <div className="text-[11px] text-slate-400 mt-1">{sub}</div>}
      </div>
    </div>
  );
}

/* ---------- Status pill ---------- */
function StatusPill({ status }) {
  return <span className={STATUS_BADGE[status] || "badge-gray"}>{status}</span>;
}

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    api.get("/admin/dashboard")
      .then(({ data }) => setData(data))
      .catch((e) => setErr(e?.response?.data?.error || e.message));
  }, []);

  if (err) return <div className="rounded-xl bg-red-50 text-red-700 text-sm px-3 py-2">{err}</div>;
  if (!data) return <div className="text-slate-500 text-sm">Loading dashboard…</div>;

  const { stats, recent_students, recent_applications } = data;

  /* ----- status distribution ----- */
  const statusItems = Object.entries(stats.applications_by_status).map(([name, value]) => ({ name, value }));
  const totalApps = statusItems.reduce((a, b) => a + b.value, 0);

  /* ----- registrations trend (14d) ----- */
  const trend = (() => {
    const byDay = {};
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      byDay[d.toISOString().slice(0, 10)] = 0;
    }
    recent_students.forEach((s) => {
      const k = (s.created_at || "").slice(0, 10);
      if (k in byDay) byDay[k] += 1;
    });
    return Object.entries(byDay).map(([date, count]) => ({ day: date.slice(5), count }));
  })();

  /* ----- application funnel ----- */
  const funnel = [
    { stage: "Submitted", value: stats.applications_total, color: "#2f63f6" },
    { stage: "Pending", value: stats.applications_pending, color: "#f59e0b" },
    { stage: "Approved", value: stats.applications_approved, color: "#16a34a" },
    { stage: "Rejected", value: stats.applications_rejected, color: "#dc2626" },
  ];
  const maxFunnel = Math.max(...funnel.map((f) => f.value), 1);

  /* ----- approval rate ----- */
  const reviewed = stats.applications_approved + stats.applications_rejected;
  const approvalRate = reviewed > 0 ? Math.round((stats.applications_approved / reviewed) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* ---- KPI grid ---- */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard icon={Users} label="Registered students" value={stats.students_total} sub={`${stats.students_completed} completed profiles`} tone="brand" />
        <KpiCard icon={Wallet} label="Open bursaries" value={stats.bursaries_open} tone="green" sub="Currently accepting applications" />
        <KpiCard icon={ClipboardList} label="Total applications" value={stats.applications_total} tone="slate" sub={`${stats.applications_pending} pending review`} />
        <KpiCard icon={CheckCircle2} label="Approval rate" value={`${approvalRate}%`} tone="green" sub={`${stats.applications_approved} of ${reviewed} reviewed`} />
      </div>

      {/* ---- funnel + donut ---- */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* funnel */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-900">Application funnel</h3>
            <Activity className="h-4 w-4 text-slate-400" />
          </div>
          <div className="space-y-3">
            {funnel.map((f) => (
              <div key={f.stage}>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-slate-600">{f.stage}</span>
                  <span className="text-slate-900 font-semibold tabular-nums">{f.value}</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${(f.value / maxFunnel) * 100}%`, backgroundColor: f.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* donut */}
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-1">
            <h3 className="font-semibold text-slate-900">Applications by status</h3>
            <span className="text-xs text-slate-500">{totalApps} total</span>
          </div>
          {statusItems.length === 0 ? (
            <div className="text-sm text-slate-500 py-10 text-center">No applications yet.</div>
          ) : (
            <div style={{ width: "100%", height: 240 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={statusItems}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={55}
                    outerRadius={90}
                    paddingAngle={2}
                    stroke="#fff"
                    strokeWidth={2}
                  >
                    {statusItems.map((e) => (
                      <Cell key={e.name} fill={PIE_COLORS[e.name] || "#94a3b8"} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: 12,
                      border: "1px solid #e2e8f0",
                      fontSize: 12,
                    }}
                  />
                  <Legend
                    iconType="circle"
                    iconSize={8}
                    wrapperStyle={{ fontSize: 12 }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* ---- trend area chart ---- */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="font-semibold text-slate-900">New registrations</h3>
            <p className="text-xs text-slate-500 mt-0.5">Last 14 days</p>
          </div>
          <div className="text-right">
            <div className="text-lg font-bold text-slate-900 tabular-nums">
              {trend.reduce((a, b) => a + b.count, 0)}
            </div>
            <div className="text-[11px] text-slate-500">total signups</div>
          </div>
        </div>
        <div style={{ width: "100%", height: 200 }}>
          <ResponsiveContainer>
            <AreaChart data={trend}>
              <defs>
                <linearGradient id="regGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2f63f6" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#2f63f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }}
              />
              <Area
                type="monotone"
                dataKey="count"
                stroke="#2f63f6"
                strokeWidth={2}
                fill="url(#regGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ---- recent activity ---- */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* recent students */}
        <div className="card">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-slate-900">Recent students</h3>
              <p className="text-xs text-slate-500 mt-0.5">Latest registrations</p>
            </div>
            <Link
              to="/admin/students"
              className="text-xs text-brand-600 hover:text-brand-700 inline-flex items-center gap-1 font-medium"
            >
              View all <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {recent_students.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">No students yet.</div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {recent_students.map((s) => (
                <li key={s.id} className="px-5 py-3 flex items-center gap-3 hover:bg-slate-50 transition">
                  <div className="h-9 w-9 rounded-full bg-brand-100 text-brand-700 grid place-items-center text-xs font-semibold shrink-0">
                    {s.full_name?.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-slate-900 truncate">{s.full_name}</div>
                    <div className="text-xs text-slate-500 font-mono truncate">
                      {s.student_ref} · {s.education_level}
                    </div>
                  </div>
                  <Link
                    to={`/admin/students/${s.id}`}
                    className="text-xs text-brand-600 hover:underline shrink-0"
                  >
                    View
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* recent applications */}
        <div className="card">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-slate-900">Recent applications</h3>
              <p className="text-xs text-slate-500 mt-0.5">Latest submissions</p>
            </div>
            <Link
              to="/admin/applications"
              className="text-xs text-brand-600 hover:text-brand-700 inline-flex items-center gap-1 font-medium"
            >
              View all <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {recent_applications.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">No applications yet.</div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {recent_applications.map((a) => (
                <li key={a.id} className="px-5 py-3 flex items-center gap-3 hover:bg-slate-50 transition">
                  <div className="h-9 w-9 rounded-full bg-slate-100 text-slate-600 grid place-items-center shrink-0">
                    <ClipboardList className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-slate-900 truncate">{a.bursary_name}</div>
                    <div className="text-xs text-slate-500 font-mono truncate">{a.ref}</div>
                  </div>
                  <StatusPill status={a.status} />
                  <Link
                    to={`/admin/applications/${a.id}`}
                    className="text-xs text-brand-600 hover:underline shrink-0"
                  >
                    Review
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}