import { useEffect, useState, useMemo } from "react";
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, LabelList
} from "recharts";
import {
  FileText, PieChart as PieIcon, BarChart2, Calendar,
  Filter, Download, ArrowUpRight, CheckCircle2, AlertCircle
} from "lucide-react";
import { api } from "../../App";

const PIE_COLORS = {
  Submitted: "#2f63f6", 
  "Under Review": "#f59e0b",
  "Additional Information Required": "#eab308", 
  Approved: "#16a34a", 
  Rejected: "#dc2626",
};

/* --- Custom Tooltip for Charts --- */
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-3 border border-slate-200 shadow-xl rounded-xl text-sm">
        <p className="font-semibold text-slate-900 mb-1">{label || payload[0].name}</p>
        <p className="text-brand-600 font-medium">
          {payload[0].value} application{payload[0].value !== 1 ? "s" : ""}
        </p>
      </div>
    );
  }
  return null;
};

export default function Reports() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  const load = async () => {
    setLoading(true);
    setErr("");
    try {
      const params = {};
      if (from) params.from = from;
      if (to) params.to = to;
      const { data } = await api.get("/admin/reports", { params });
      setData(data);
    } catch (e) {
      setErr(e?.response?.data?.error || e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const onSubmit = (e) => {
    e.preventDefault();
    load();
  };

  const clearFilters = () => {
    setFrom("");
    setTo("");
    // Optionally reload immediately
    setTimeout(() => load(), 0); 
  };

  const statusItems = data ? Object.entries(data.applications_by_status).map(([name, value]) => ({ name, value })) : [];
  const bursaryItems = data ? Object.entries(data.applications_by_bursary).map(([name, count]) => ({ name, count })) : [];
  
  // Calculate approval rate
  const total = data?.total_applications || 0;
  const approved = data?.applications_by_status["Approved"] || 0;
  const approvalRate = total > 0 ? Math.round((approved / total) * 100) : 0;

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Reports & Analytics</h2>
          <p className="text-sm text-slate-500">Analyze application trends and bursary performance.</p>
        </div>
        {(from || to) && (
          <button onClick={clearFilters} className="btn-ghost text-xs bg-slate-100 hover:bg-slate-200">
            <X className="h-3.5 w-3.5" /> Clear dates
          </button>
        )}
      </div>

      {/* Filter Bar */}
      <form onSubmit={onSubmit} className="card p-4 flex flex-col sm:flex-row gap-4 items-end bg-slate-50 border-slate-200">
        <div className="flex-1 grid grid-cols-2 gap-3">
          <div>
            <label className="label text-xs font-semibold text-slate-600">From Date</label>
            <input
              type="date"
              className="input bg-white"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
            />
          </div>
          <div>
            <label className="label text-xs font-semibold text-slate-600">To Date</label>
            <input
              type="date"
              className="input bg-white"
              value={to}
              onChange={(e) => setTo(e.target.value)}
            />
          </div>
        </div>
        <button type="submit" className="btn-primary h-[42px] px-6">
          <Filter className="h-4 w-4" /> Apply Filter
        </button>
      </form>

      {err && (
        <div className="rounded-xl bg-red-50 text-red-700 text-sm px-3 py-2 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" /> {err}
        </div>
      )}

      {loading ? (
        <div className="card p-12 text-center">
          <div className="h-6 w-6 rounded-full border-2 border-slate-200 border-t-brand-600 animate-spin mx-auto" />
          <div className="text-sm text-slate-500 mt-3">Generating report…</div>
        </div>
      ) : !data ? null : (
        <>
          {/* Top Stat Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="card p-5 border-l-4 border-l-brand-500">
              <div className="flex items-center gap-3 mb-2">
                <div className="h-8 w-8 rounded-lg bg-brand-50 text-brand-600 grid place-items-center">
                  <FileText className="h-4 w-4" />
                </div>
                <div className="text-sm font-medium text-slate-500">Total Applications</div>
              </div>
              <div className="text-3xl font-bold text-slate-900 tabular-nums">{total}</div>
            </div>
            
            <div className="card p-5 border-l-4 border-l-green-500">
              <div className="flex items-center gap-3 mb-2">
                <div className="h-8 w-8 rounded-lg bg-green-50 text-green-600 grid place-items-center">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
                <div className="text-sm font-medium text-slate-500">Approved</div>
              </div>
              <div className="flex items-baseline gap-2">
                <div className="text-3xl font-bold text-slate-900 tabular-nums">{approved}</div>
                <div className="text-sm font-medium text-green-600 flex items-center bg-green-50 px-1.5 py-0.5 rounded">
                  <ArrowUpRight className="h-3 w-3 mr-0.5" /> {approvalRate}%
                </div>
              </div>
            </div>

            <div className="card p-5 border-l-4 border-l-amber-500">
              <div className="flex items-center gap-3 mb-2">
                <div className="h-8 w-8 rounded-lg bg-amber-50 text-amber-600 grid place-items-center">
                  <Calendar className="h-4 w-4" />
                </div>
                <div className="text-sm font-medium text-slate-500">Pending Review</div>
              </div>
              <div className="text-3xl font-bold text-slate-900 tabular-nums">
                {(data.applications_by_status["Submitted"] || 0) + (data.applications_by_status["Under Review"] || 0)}
              </div>
            </div>
          </div>

          {/* Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Status Donut Chart */}
            <div className="card p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                  <PieIcon className="h-4 w-4 text-slate-400" /> Applications by Status
                </h3>
              </div>
              {statusItems.length === 0 ? (
                <div className="text-sm text-slate-500 py-12 text-center border-2 border-dashed border-slate-100 rounded-xl">
                  No application data for this period.
                </div>
              ) : (
                <div style={{ width: "100%", height: 300 }}>
                  <ResponsiveContainer>
                    <PieChart>
                      <Pie
                        data={statusItems}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={70}
                        outerRadius={100}
                        paddingAngle={3}
                        stroke="#fff"
                        strokeWidth={2}
                      >
                        {statusItems.map((e) => (
                          <Cell key={e.name} fill={PIE_COLORS[e.name] || "#94a3b8"} />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                      <Legend 
                        iconType="circle" 
                        iconSize={8}
                        wrapperStyle={{ fontSize: "12px", paddingTop: "20px" }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            {/* Bursary Bar Chart */}
            <div className="card p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                  <BarChart2 className="h-4 w-4 text-slate-400" /> Applications by Bursary
                </h3>
              </div>
              {bursaryItems.length === 0 ? (
                <div className="text-sm text-slate-500 py-12 text-center border-2 border-dashed border-slate-100 rounded-xl">
                  No bursary data for this period.
                </div>
              ) : (
                <div style={{ width: "100%", height: 300 }}>
                  <ResponsiveContainer>
                    <BarChart 
                      data={bursaryItems} 
                      layout="vertical" 
                      margin={{ left: 10, right: 30, top: 10, bottom: 10 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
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
                        width={140} 
                        tick={{ fontSize: 11, fill: "#334155", fontWeight: 500 }} 
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip content={<CustomTooltip />} cursor={{ fill: "#f1f5f9" }} />
                      <Bar dataKey="count" fill="#2f63f6" radius={[0, 4, 4, 0]} barSize={24}>
                        <LabelList dataKey="count" position="right" fill="#64748b" fontSize={11} />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}