import { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  ClipboardList, ChevronRight, Clock, CheckCircle2, XCircle,
  AlertCircle, FileText, Search, Plus, Wallet
} from "lucide-react";
import { api } from "../../App";

/* --- Status badge styling --- */
const STATUS_MAP = {
  "Submitted": { cls: "bg-blue-50 text-blue-700 border-blue-200", icon: FileText, step: 1 },
  "Under Review": { cls: "bg-amber-50 text-amber-700 border-amber-200", icon: Clock, step: 2 },
  "Additional Information Required": { cls: "bg-orange-50 text-orange-700 border-orange-200", icon: AlertCircle, step: 2 },
  "Approved": { cls: "bg-green-50 text-green-700 border-green-200", icon: CheckCircle2, step: 3 },
  "Rejected": { cls: "bg-red-50 text-red-700 border-red-200", icon: XCircle, step: 3 },
};

/* --- Visual Stepper --- */
function StatusStepper({ status }) {
  const currentStep = STATUS_MAP[status]?.step || 1;
  const isRejected = status === "Rejected";

  const steps = [
    { id: 1, label: "Submitted" },
    { id: 2, label: "In Review" },
    { id: 3, label: isRejected ? "Rejected" : "Decision" },
  ];

  return (
    <div className="flex items-center gap-1 mt-3">
      {steps.map((step, i) => {
        const isActive = currentStep >= step.id;
        const isLast = i === steps.length - 1;
        
        return (
          <div key={step.id} className="flex items-center flex-1">
            <div className="flex flex-col items-center gap-1 flex-1">
              <div className="flex items-center w-full">
                {/* Line before */}
                <div className={`h-0.5 flex-1 ${i === 0 ? "bg-transparent" : isActive ? (isRejected && isLast ? "bg-red-500" : "bg-brand-500") : "bg-slate-200"}`} />
                
                {/* Dot */}
                <div className={`h-2.5 w-2.5 rounded-full border-2 shrink-0 ${
                  isActive 
                    ? (isRejected && isLast ? "border-red-500 bg-red-500" : "border-brand-500 bg-brand-500") 
                    : "border-slate-300 bg-white"
                }`} />
                
                {/* Line after */}
                <div className={`h-0.5 flex-1 ${isLast ? "bg-transparent" : isActive && currentStep > step.id ? (isRejected ? "bg-red-500" : "bg-brand-500") : "bg-slate-200"}`} />
              </div>
              <span className={`text-[10px] font-medium ${
                isActive ? (isRejected && isLast ? "text-red-600" : "text-brand-700") : "text-slate-400"
              }`}>
                {step.label}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function MyApplications() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [q, setQ] = useState("");

  useEffect(() => {
    api.get("/student/applications")
      .then(({ data }) => setItems(data.items))
      .catch((e) => setErr(e.message))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    if (!q) return items;
    const lower = q.toLowerCase();
    return items.filter(
      (a) => a.bursary_name.toLowerCase().includes(lower) || a.ref.toLowerCase().includes(lower)
    );
  }, [items, q]);

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">My Applications</h2>
          <p className="text-sm text-slate-500">
            {items.length === 0 
              ? "Track the status of every bursary application you submit."
              : `You have submitted ${items.length} application${items.length !== 1 ? "s" : ""}.`}
          </p>
        </div>
        <Link to="/student/bursaries" className="btn-primary">
          <Plus className="h-4 w-4" /> Apply for bursary
        </Link>
      </div>

      {err && (
        <div className="rounded-xl bg-red-50 text-red-700 text-sm px-3 py-2 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {err}
        </div>
      )}

      {/* Search Bar */}
      {!loading && items.length > 0 && (
        <div className="card p-3 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              className="input pl-9"
              placeholder="Search by bursary name or application ref..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
        </div>
      )}

      {/* List */}
      {loading ? (
        <div className="card p-12 text-center">
          <div className="h-6 w-6 rounded-full border-2 border-slate-200 border-t-brand-600 animate-spin mx-auto" />
          <div className="text-sm text-slate-500 mt-3">Loading your applications…</div>
        </div>
      ) : items.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="h-16 w-16 rounded-2xl bg-brand-50 text-brand-600 grid place-items-center mx-auto mb-4">
            <ClipboardList className="h-7 w-7" />
          </div>
          <h3 className="font-semibold text-slate-900">No applications yet</h3>
          <p className="text-sm text-slate-500 mt-1 mb-5 max-w-sm mx-auto">
            You haven't applied for any bursaries. Browse available opportunities and submit your first application.
          </p>
          <Link to="/student/bursaries" className="btn-primary">
            <Wallet className="h-4 w-4" /> Browse Bursaries
          </Link>
        </div>
      ) : filtered.length === 0 ? (
        <div className="card p-8 text-center">
          <div className="font-medium text-slate-900">No applications match your search</div>
          <p className="text-sm text-slate-500 mt-1">Try a different bursary name or reference number.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filtered.map((a) => {
            const status = STATUS_MAP[a.status] || STATUS_MAP["Submitted"];
            const StatusIcon = status.icon;

            return (
              <Link
                key={a.id}
                to={`/student/applications/${a.id}`}
                className="card p-0 overflow-hidden hover:shadow-md hover:border-brand-200 transition border border-slate-200 group flex flex-col sm:flex-row"
              >
                <div className="p-5 flex-1 border-b sm:border-b-0 sm:border-r border-slate-100">
                  {/* Top row: Ref & Status */}
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="font-mono text-[11px] font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                      {a.ref}
                    </span>
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${status.cls}`}>
                      <StatusIcon className="h-3 w-3" />
                      {a.status}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 group-hover:text-brand-700 transition">
                    {a.bursary_name}
                  </h3>
                  
                  <div className="flex items-center gap-4 mt-3 text-xs text-slate-500">
                    <span className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" />
                      {new Date(a.submitted_at).toLocaleDateString()}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Wallet className="h-3.5 w-3.5" />
                      KES {Number(a.amount_requested || 0).toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Right side: Stepper & CTA */}
                <div className="p-5 flex flex-row sm:flex-col justify-between items-center sm:items-end bg-slate-50 sm:w-48 shrink-0">
                  <StatusStepper status={a.status} />
                  <div className="hidden sm:flex items-center gap-1 text-sm font-medium text-brand-600 group-hover:translate-x-1 transition-transform mt-4">
                    View details <ChevronRight className="h-4 w-4" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}