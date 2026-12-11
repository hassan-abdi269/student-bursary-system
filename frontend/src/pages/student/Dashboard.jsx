import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ClipboardList, CheckCircle2, Clock, FileText, AlertCircle,
  ArrowUpRight, Sparkles, BookOpen, Upload, ChevronRight,
} from "lucide-react";
import { api } from "../../App";

function statusBadge(status) {
  const map = {
    Approved: "badge-green",
    Rejected: "badge-red",
    Submitted: "badge-blue",
    "Under Review": "badge-yellow",
    "Additional Information Required": "badge-yellow",
  };
  return <span className={map[status] || "badge-gray"}>{status}</span>;
}

function KpiCard({ icon: Icon, label, value, tone = "brand", sub }) {
  const tones = {
    brand: { bg: "bg-brand-50", fg: "text-brand-600" },
    green: { bg: "bg-green-50", fg: "text-green-600" },
    amber: { bg: "bg-amber-50", fg: "text-amber-600" },
    red: { bg: "bg-red-50", fg: "text-red-600" },
    slate: { bg: "bg-slate-100", fg: "text-slate-600" },
  }[tone];

  return (
    <div className="card p-5">
      <div className={`h-10 w-10 rounded-xl grid place-items-center ${tones.bg} ${tones.fg}`}>
        <Icon className="h-5 w-5" />
      </div>
      <div className="mt-3">
        <div className="text-2xl font-bold text-slate-900 tabular-nums">{value}</div>
        <div className="text-xs text-slate-500 mt-0.5">{label}</div>
        {sub && <div className="text-[11px] text-slate-400 mt-1">{sub}</div>}
      </div>
    </div>
  );
}

/* -------- Profile checklist row -------- */
function ChecklistRow({ done, label, hint }) {
  return (
    <li className="flex items-start gap-3 py-2">
      {done ? (
        <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
      ) : (
        <AlertCircle className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" />
      )}
      <div className="flex-1 min-w-0">
        <div className={`text-sm ${done ? "text-slate-500 line-through" : "text-slate-700 font-medium"}`}>
          {label}
        </div>
        {!done && hint && (
          <div className="text-xs text-slate-400 mt-0.5">{hint}</div>
        )}
      </div>
    </li>
  );
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/student/dashboard")
      .then(({ data }) => setData(data))
      .catch((e) => setError(e?.response?.data?.error || e.message));
  }, []);

  if (error) return <div className="rounded-xl bg-red-50 text-red-700 text-sm px-3 py-2">{error}</div>;
  if (!data) return <div className="text-slate-500 text-sm">Loading dashboard…</div>;

  const { user, stats, profile_completion, latest_application } = data;

  const initials = (user.full_name || "")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  /* ---- checklist state ---- */
  const checklist = [
    { done: true, label: "Account created" },
    {
      done: profile_completion >= 40,
      label: "Personal biodata completed",
      hint: "Date of birth, gender, county",
    },
    {
      done: profile_completion >= 70,
      label: "Education & guardian details",
      hint: "Institution, course, guardian info",
    },
    {
      done: profile_completion >= 90,
      label: "Supporting documents uploaded",
      hint: "KCSE, admission letter, fee structure",
    },
  ];
  const completedCount = checklist.filter((c) => c.done).length;

  /* ---- determine next action ---- */
  const nextAction = (() => {
    if (profile_completion < 100) {
      return {
        title: "Complete your profile",
        desc: "Your profile is required before applying to bursaries.",
        cta: "Continue",
        to: "/student/biodata",
        tone: "amber",
      };
    }
    if (!latest_application) {
      return {
        title: "Browse bursaries",
        desc: "You haven't applied for any bursary yet.",
        cta: "Browse",
        to: "/student/bursaries",
        tone: "brand",
      };
    }
    if (latest_application.status === "Additional Information Required") {
      return {
        title: "Additional info required",
        desc: "Your latest application needs more details.",
        cta: "Review",
        to: `/student/applications/${latest_application.id}`,
        tone: "amber",
      };
    }
    return {
      title: "Explore more opportunities",
      desc: "Find new bursaries that match your level.",
      cta: "Browse",
      to: "/student/bursaries",
      tone: "brand",
    };
  })();

  return (
    <div className="space-y-6">
      {/* ---------- Hero / welcome ---------- */}
      <div className="rounded-2xl bg-gradient-to-br from-brand-600 via-brand-700 to-brand-800 text-white p-6 sm:p-8 shadow-lg relative overflow-hidden">
        {/* subtle grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.08] pointer-events-none"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, white 1px, transparent 0)",
            backgroundSize: "22px 22px",
          }}
        />

        <div className="relative flex flex-col sm:flex-row sm:items-center gap-5">
          <div className="h-16 w-16 rounded-2xl bg-white/15 backdrop-blur-sm ring-2 ring-white/20 grid place-items-center text-xl font-bold shrink-0">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 text-xs text-brand-100 font-medium mb-1">
              <Sparkles className="h-3.5 w-3.5" />
              Student Dashboard
            </div>
            <h1 className="text-xl sm:text-2xl font-bold truncate">
              Welcome back, {user.full_name.split(" ")[0]}
            </h1>
            <p className="text-brand-100 text-sm mt-1">
              {user.student_ref} · {user.education_level}
            </p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-center sm:min-w-[120px]">
            <div className="text-[11px] text-brand-100 uppercase tracking-wide">
              Profile
            </div>
            <div className="text-2xl font-bold tabular-nums">{profile_completion}%</div>
          </div>
        </div>
      </div>

      {/* ---------- KPI row ---------- */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          icon={FileText}
          label="Profile completion"
          value={`${profile_completion}%`}
          tone="brand"
          sub={profile_completion >= 100 ? "Complete" : "In progress"}
        />
        <KpiCard
          icon={ClipboardList}
          label="Total applications"
          value={stats.applications_total}
          tone="slate"
        />
        <KpiCard
          icon={Clock}
          label="Pending review"
          value={stats.applications_pending}
          tone="amber"
        />
        <KpiCard
          icon={CheckCircle2}
          label="Approved"
          value={stats.applications_approved}
          tone="green"
        />
      </div>

      {/* ---------- Next-action banner ---------- */}
      <Link
        to={nextAction.to}
        className="block rounded-2xl border border-slate-200 bg-white hover:border-brand-300 hover:shadow-md transition p-5 group"
      >
        <div className="flex items-center gap-4">
          <div
            className={`h-12 w-12 rounded-xl grid place-items-center shrink-0 ${
              nextAction.tone === "amber"
                ? "bg-amber-50 text-amber-600"
                : "bg-brand-50 text-brand-600"
            }`}
          >
            {nextAction.tone === "amber" ? (
              <AlertCircle className="h-5 w-5" />
            ) : (
              <Sparkles className="h-5 w-5" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-medium text-slate-500 uppercase tracking-wide">
              Next step
            </div>
            <div className="font-semibold text-slate-900 mt-0.5">{nextAction.title}</div>
            <div className="text-sm text-slate-500 mt-0.5 truncate">{nextAction.desc}</div>
          </div>
          <div
            className={`inline-flex items-center gap-1 text-sm font-medium shrink-0 ${
              nextAction.tone === "amber" ? "text-amber-700" : "text-brand-700"
            } group-hover:gap-2 transition-all`}
          >
            {nextAction.cta}
            <ChevronRight className="h-4 w-4" />
          </div>
        </div>
      </Link>

      {/* ---------- Checklist + latest application ---------- */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* profile checklist */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="font-semibold text-slate-900">Profile checklist</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {completedCount} of {checklist.length} steps complete
              </p>
            </div>
            <div className="text-sm font-semibold text-slate-900 tabular-nums">
              {Math.round((completedCount / checklist.length) * 100)}%
            </div>
          </div>

          {/* progress bar */}
          <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden mb-3">
            <div
              className="h-full rounded-full bg-gradient-to-r from-brand-500 to-brand-600 transition-all duration-500"
              style={{ width: `${(completedCount / checklist.length) * 100}%` }}
            />
          </div>

          <ul className="divide-y divide-slate-100">
            {checklist.map((c) => (
              <ChecklistRow key={c.label} {...c} />
            ))}
          </ul>

          <Link to="/student/biodata" className="btn-ghost mt-4 w-full">
            <BookOpen className="h-4 w-4" /> Update my biodata
          </Link>
        </div>

        {/* latest application */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-slate-900">Latest application</h3>
            {latest_application && (
              <Link
                to="/student/applications"
                className="text-xs text-brand-600 hover:text-brand-700 inline-flex items-center gap-1 font-medium"
              >
                View all <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>

          {latest_application ? (
            <div className="space-y-4">
              <div className="rounded-xl bg-slate-50 p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-xs text-slate-500">
                    {latest_application.ref}
                  </span>
                  {statusBadge(latest_application.status)}
                </div>
                <div className="font-semibold text-slate-900">
                  {latest_application.bursary_name}
                </div>
                <div className="mt-2 flex items-center justify-between text-sm">
                  <span className="text-slate-500">Requested</span>
                  <span className="font-semibold text-slate-900">
                    KES {Number(latest_application.amount_requested || 0).toLocaleString()}
                  </span>
                </div>
              </div>

              <Link
                to={`/student/applications/${latest_application.id}`}
                className="btn-primary w-full"
              >
                View application
              </Link>
            </div>
          ) : (
            <div className="text-center py-6">
              <div className="h-14 w-14 rounded-full bg-slate-100 text-slate-400 grid place-items-center mx-auto mb-3">
                <ClipboardList className="h-6 w-6" />
              </div>
              <div className="font-medium text-slate-900">No applications yet</div>
              <p className="text-sm text-slate-500 mt-1 mb-4">
                Browse bursaries and apply to get started.
              </p>
              <Link to="/student/bursaries" className="btn-primary w-full">
                Browse opportunities
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* ---------- Quick actions ---------- */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <Link
          to="/student/documents"
          className="card p-4 hover:shadow-md hover:border-brand-200 border border-transparent transition group"
        >
          <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 grid place-items-center mb-3 group-hover:scale-105 transition">
            <Upload className="h-5 w-5" />
          </div>
          <div className="font-medium text-slate-900 text-sm">Upload documents</div>
          <div className="text-xs text-slate-500 mt-0.5">KCSE, admission, fees</div>
        </Link>

        <Link
          to="/student/bursaries"
          className="card p-4 hover:shadow-md hover:border-brand-200 border border-transparent transition group"
        >
          <div className="h-10 w-10 rounded-xl bg-green-50 text-green-600 grid place-items-center mb-3 group-hover:scale-105 transition">
            <ClipboardList className="h-5 w-5" />
          </div>
          <div className="font-medium text-slate-900 text-sm">Browse bursaries</div>
          <div className="text-xs text-slate-500 mt-0.5">Find matches for you</div>
        </Link>

        <Link
          to="/student/notifications"
          className="card p-4 hover:shadow-md hover:border-brand-200 border border-transparent transition group col-span-2 sm:col-span-1"
        >
          <div className="h-10 w-10 rounded-xl bg-amber-50 text-amber-600 grid place-items-center mb-3 group-hover:scale-105 transition">
            <Clock className="h-5 w-5" />
          </div>
          <div className="font-medium text-slate-900 text-sm">Notifications</div>
          <div className="text-xs text-slate-500 mt-0.5">Application updates</div>
        </Link>
      </div>
    </div>
  );
}