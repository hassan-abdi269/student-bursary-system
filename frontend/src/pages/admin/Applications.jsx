import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search, ClipboardList, ChevronLeft, ChevronRight, Eye,
  Clock, CheckCircle2, XCircle, AlertCircle, FileText, X,
} from "lucide-react";
import { api } from "../../App";

const STATUSES = [
  "",
  "Submitted",
  "Under Review",
  "Additional Information Required",
  "Approved",
  "Rejected",
];

const STATUS_MAP = {
  "Submitted": {
    cls: "bg-blue-50 text-blue-700 border-blue-200",
    icon: FileText,
  },
  "Under Review": {
    cls: "bg-amber-50 text-amber-700 border-amber-200",
    icon: Clock,
  },
  "Additional Information Required": {
    cls: "bg-yellow-50 text-yellow-700 border-yellow-200",
    icon: AlertCircle,
  },
  "Approved": {
    cls: "bg-green-50 text-green-700 border-green-200",
    icon: CheckCircle2,
  },
  "Rejected": {
    cls: "bg-red-50 text-red-700 border-red-200",
    icon: XCircle,
  },
};

const PER_PAGE = 20;

// Tolerant normalization: lowercase, collapse whitespace, trim
const norm = (s) => String(s ?? "").toLowerCase().replace(/\s+/g, " ").trim();

export default function Applications() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  /* ─── Load all applications once ─── */
  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setErr("");
    api
      .get("/admin/applications")
      .then(({ data }) => {
        if (!mounted) return;
        setItems(data.items || []);
      })
      .catch((e) => {
        if (mounted) setErr(e?.response?.data?.error || e.message);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  /* ─── Reset page when filters change ─── */
  useEffect(() => {
    setPage(1);
  }, [q, status]);

  /* ─── Client-side filtering ─── */
  const filtered = useMemo(() => {
    const nq = norm(q);
    const ns = norm(status);
    return items.filter((a) => {
      const matchesStatus = !ns || norm(a.status) === ns;
      const matchesQ =
        !nq ||
        norm(a.ref).includes(nq) ||
        norm(a.bursary_name).includes(nq) ||
        norm(a.student_name).includes(nq) ||
        norm(a.reg_no).includes(nq);
      return matchesStatus && matchesQ;
    });
  }, [items, q, status]);

  /* ─── Pagination on filtered results ─── */
  const total = filtered.length;
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const current = Math.min(page, pages);
  const pageItems = filtered.slice(
    (current - 1) * PER_PAGE,
    current * PER_PAGE
  );

  /* ─── Page number window ─── */
  const pageNumbers = useMemo(() => {
    const max = 5;
    const arr = [];
    if (pages <= max) {
      for (let i = 1; i <= pages; i++) arr.push(i);
    } else {
      const start = Math.max(1, Math.min(current - 2, pages - max + 1));
      for (let i = start; i < start + max; i++) arr.push(i);
    }
    return arr;
  }, [current, pages]);

  const clearFilters = () => {
    setQ("");
    setStatus("");
    setPage(1);
  };

  const hasFilters = q || status;

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Applications</h2>
          <p className="text-sm text-slate-500">
            Review and manage student bursary applications.
          </p>
        </div>
        {hasFilters && (
          <button
            onClick={clearFilters}
            className="btn-ghost text-xs bg-slate-100 hover:bg-slate-200"
          >
            <X className="h-3.5 w-3.5" /> Clear filters
          </button>
        )}
      </div>

      {/* Filter Bar */}
      <div className="card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            className="input pl-9"
            placeholder="Search by application ref, student name or reg no..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <select
          className="input sm:w-64"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s || "All statuses"}
            </option>
          ))}
        </select>
      </div>

      {err && (
        <div className="rounded-xl bg-red-50 text-red-700 text-sm px-3 py-2 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {err}
        </div>
      )}

      {/* Data Table */}
      {loading ? (
        <div className="card p-12 text-center">
          <div className="h-6 w-6 rounded-full border-2 border-slate-200 border-t-brand-600 animate-spin mx-auto" />
          <div className="text-sm text-slate-500 mt-3">Loading applications…</div>
        </div>
      ) : pageItems.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="h-16 w-16 rounded-2xl bg-slate-100 text-slate-400 grid place-items-center mx-auto mb-4">
            <ClipboardList className="h-7 w-7" />
          </div>
          <h3 className="font-semibold text-slate-900">No applications found</h3>
          <p className="text-sm text-slate-500 mt-1">
            {hasFilters
              ? "Try adjusting your search or filters."
              : "No students have submitted applications yet."}
          </p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-600 border-b border-slate-100">
                <tr>
                  <th className="font-medium px-5 py-3">Ref</th>
                  <th className="font-medium px-5 py-3">Bursary</th>
                  <th className="font-medium px-5 py-3">Amount Requested</th>
                  <th className="font-medium px-5 py-3">Status</th>
                  <th className="font-medium px-5 py-3">Date</th>
                  <th className="font-medium px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pageItems.map((a) => {
                  const stat = STATUS_MAP[a.status] || {
                    cls: "bg-slate-100 text-slate-600 border-slate-200",
                    icon: AlertCircle,
                  };
                  const StatusIcon = stat.icon;

                  return (
                    <tr key={a.id} className="hover:bg-slate-50/70 transition">
                      <td className="px-5 py-3">
                        <span className="font-mono text-xs font-medium text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                          {a.ref}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        <div className="font-medium text-slate-900">
                          {a.bursary_name}
                        </div>
                      </td>
                      <td className="px-5 py-3 font-medium text-slate-700">
                        KES {Number(a.amount_requested || 0).toLocaleString()}
                      </td>
                      <td className="px-5 py-3">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${stat.cls}`}
                        >
                          <StatusIcon className="h-3.5 w-3.5" />
                          {a.status}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-slate-500 text-xs">
                        {a.submitted_at
                          ? new Date(a.submitted_at).toLocaleDateString()
                          : "—"}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <Link
                          to={`/admin/applications/${a.id}`}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-600 hover:text-brand-700 bg-brand-50 hover:bg-brand-100 px-2.5 py-1.5 rounded-lg transition"
                        >
                          <Eye className="h-3.5 w-3.5" /> Review
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pagination */}
      {pages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-sm text-slate-500">
            Showing{" "}
            <span className="font-medium text-slate-700">
              {(current - 1) * PER_PAGE + 1}–{Math.min(current * PER_PAGE, total)}
            </span>{" "}
            of <span className="font-medium text-slate-700">{total}</span>
          </div>
          <div className="flex items-center gap-1">
            <button
              disabled={current <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="btn-ghost text-xs px-2 py-1.5 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            {pageNumbers.map((n) => (
              <button
                key={n}
                onClick={() => setPage(n)}
                className={[
                  "min-w-[32px] h-8 rounded-lg text-xs font-medium transition",
                  n === current
                    ? "bg-brand-600 text-white"
                    : "text-slate-600 hover:bg-slate-100",
                ].join(" ")}
              >
                {n}
              </button>
            ))}
            <button
              disabled={current >= pages}
              onClick={() => setPage((p) => Math.min(pages, p + 1))}
              className="btn-ghost text-xs px-2 py-1.5 disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}