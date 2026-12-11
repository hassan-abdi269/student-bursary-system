import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search, Users, X, ChevronLeft, ChevronRight, Eye,
  GraduationCap, UserCheck, UserX,
} from "lucide-react";
import { api } from "../../App";

const LEVELS = ["High School", "College", "TVET", "University"];
const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];

function StatusBadge({ active }) {
  return active ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-green-50 text-green-700 px-2 py-0.5 text-xs font-medium">
      <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
      Active
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full bg-red-50 text-red-700 px-2 py-0.5 text-xs font-medium">
      <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
      Inactive
    </span>
  );
}

function Avatar({ name }) {
  const initials = (name || "?")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  // deterministic color from name
  const hues = ["bg-blue-100 text-blue-700", "bg-purple-100 text-purple-700",
    "bg-emerald-100 text-emerald-700", "bg-amber-100 text-amber-700",
    "bg-rose-100 text-rose-700", "bg-indigo-100 text-indigo-700"];
  const idx = (name || "").length % hues.length;
  return (
    <div className={`h-8 w-8 rounded-full grid place-items-center text-xs font-semibold shrink-0 ${hues[idx]}`}>
      {initials}
    </div>
  );
}

export default function Students() {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [perPage, setPerPage] = useState(20);
  const [q, setQ] = useState("");
  const [level, setLevel] = useState("");
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    setLoading(true);
    setErr("");
    const params = { page, per_page: perPage };
    if (q) params.q = q;
    if (level) params.level = level;
    api
      .get("/admin/students", { params })
      .then(({ data }) => {
        setItems(data.items);
        setTotal(data.total);
        setPages(data.pages);
      })
      .catch((e) => setErr(e?.response?.data?.error || e.message))
      .finally(() => setLoading(false));
  }, [page, q, level, perPage]);

  /* ----- derived stats for the top strip ----- */
  const activeCount = useMemo(
    () => items.filter((s) => s.is_active).length,
    [items]
  );
  const inactiveCount = useMemo(
    () => items.filter((s) => !s.is_active).length,
    [items]
  );

  /* ----- page number buttons ----- */
  const pageNumbers = useMemo(() => {
    const max = 5;
    const arr = [];
    if (pages <= max) {
      for (let i = 1; i <= pages; i++) arr.push(i);
    } else {
      const start = Math.max(1, Math.min(page - 2, pages - max + 1));
      for (let i = start; i < start + max; i++) arr.push(i);
    }
    return arr;
  }, [page, pages]);

  const clearFilters = () => {
    setQ("");
    setLevel("");
    setPage(1);
  };

  const hasFilters = q || level;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Students</h2>
          <p className="text-sm text-slate-500">
            {total} registered · {activeCount} active on this page
          </p>
        </div>
        {hasFilters && (
          <button
            onClick={clearFilters}
            className="btn-ghost text-xs"
            type="button"
          >
            <X className="h-3.5 w-3.5" /> Clear filters
          </button>
        )}
      </div>

      {/* Stats strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="card p-4 flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-brand-50 text-brand-600 grid place-items-center">
            <Users className="h-4 w-4" />
          </div>
          <div>
            <div className="text-lg font-bold text-slate-900 tabular-nums">{total}</div>
            <div className="text-[11px] text-slate-500">Total students</div>
          </div>
        </div>
        <div className="card p-4 flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-green-50 text-green-600 grid place-items-center">
            <UserCheck className="h-4 w-4" />
          </div>
          <div>
            <div className="text-lg font-bold text-slate-900 tabular-nums">{activeCount}</div>
            <div className="text-[11px] text-slate-500">Active (page)</div>
          </div>
        </div>
        <div className="card p-4 flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-red-50 text-red-600 grid place-items-center">
            <UserX className="h-4 w-4" />
          </div>
          <div>
            <div className="text-lg font-bold text-slate-900 tabular-nums">{inactiveCount}</div>
            <div className="text-[11px] text-slate-500">Inactive (page)</div>
          </div>
        </div>
        <div className="card p-4 flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-slate-100 text-slate-600 grid place-items-center">
            <GraduationCap className="h-4 w-4" />
          </div>
          <div>
            <div className="text-lg font-bold text-slate-900 tabular-nums">{pages}</div>
            <div className="text-[11px] text-slate-500">Page{pages > 1 ? "s" : ""}</div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            className="input pl-9 pr-9"
            placeholder="Search by name, email or ref…"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
          />
          {q && (
            <button
              type="button"
              onClick={() => {
                setQ("");
                setPage(1);
              }}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded text-slate-400 hover:text-slate-700"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        <select
          className="input sm:w-44"
          value={level}
          onChange={(e) => {
            setLevel(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All levels</option>
          {LEVELS.map((l) => (
            <option key={l}>{l}</option>
          ))}
        </select>
        <select
          className="input sm:w-32"
          value={perPage}
          onChange={(e) => {
            setPerPage(Number(e.target.value));
            setPage(1);
          }}
        >
          {PAGE_SIZE_OPTIONS.map((n) => (
            <option key={n} value={n}>{n} / page</option>
          ))}
        </select>
      </div>

      {err && (
        <div className="rounded-xl bg-red-50 text-red-700 text-sm px-3 py-2">{err}</div>
      )}

      {/* Table */}
      {loading ? (
        <div className="card p-8 text-center">
          <div className="h-6 w-6 rounded-full border-2 border-slate-200 border-t-brand-600 animate-spin mx-auto" />
          <div className="text-sm text-slate-500 mt-3">Loading students…</div>
        </div>
      ) : items.length === 0 ? (
        <div className="card p-10 text-center">
          <div className="h-14 w-14 rounded-full bg-slate-100 text-slate-400 grid place-items-center mx-auto mb-4">
            <Users className="h-6 w-6" />
          </div>
          <div className="font-medium text-slate-900">No students found</div>
          <p className="text-sm text-slate-500 mt-1">
            {hasFilters
              ? "Try adjusting your search or filters."
              : "Students will appear here once they register."}
          </p>
          {hasFilters && (
            <button
              onClick={clearFilters}
              className="btn-ghost text-xs mt-4"
              type="button"
            >
              <X className="h-3.5 w-3.5" /> Clear filters
            </button>
          )}
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-600 border-b border-slate-100">
                <tr>
                  <th className="text-left font-medium px-4 py-3">Student</th>
                  <th className="text-left font-medium px-4 py-3 hidden md:table-cell">Ref</th>
                  <th className="text-left font-medium px-4 py-3 hidden lg:table-cell">Level</th>
                  <th className="text-left font-medium px-4 py-3">Status</th>
                  <th className="text-right font-medium px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/70 transition">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={s.full_name} />
                        <div className="min-w-0">
                          <div className="font-medium text-slate-900 truncate">
                            {s.full_name}
                          </div>
                          <div className="text-xs text-slate-500 truncate">
                            {s.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <span className="font-mono text-xs text-slate-600 px-2 py-0.5 rounded bg-slate-100">
                        {s.student_ref}
                      </span>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell text-slate-700">
                      {s.education_level}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge active={s.is_active} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        to={`/admin/students/${s.id}`}
                        className="inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:text-brand-700 px-2 py-1 rounded-lg hover:bg-brand-50 transition"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pagination */}
      {pages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-sm text-slate-500">
            Showing <span className="font-medium text-slate-700">
              {(page - 1) * perPage + 1}–{Math.min(page * perPage, total)}
            </span> of <span className="font-medium text-slate-700">{total}</span>
          </div>
          <div className="flex items-center gap-1">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="btn-ghost text-xs px-2 py-1.5 disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            {pageNumbers.map((n) => (
              <button
                key={n}
                onClick={() => setPage(n)}
                className={[
                  "min-w-[32px] h-8 rounded-lg text-xs font-medium transition",
                  n === page
                    ? "bg-brand-600 text-white"
                    : "text-slate-600 hover:bg-slate-100",
                ].join(" ")}
              >
                {n}
              </button>
            ))}
            <button
              disabled={page >= pages}
              onClick={() => setPage((p) => Math.min(pages, p + 1))}
              className="btn-ghost text-xs px-2 py-1.5 disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}