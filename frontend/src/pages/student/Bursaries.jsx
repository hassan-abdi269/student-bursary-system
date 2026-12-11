import { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  Search, Wallet, Calendar, ArrowRight, ShieldCheck,
  MapPin, CheckCircle2, AlertCircle, Clock, X
} from "lucide-react";
import { api } from "../../App";

export default function Bursaries() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [err, setErr] = useState("");

  const load = async () => {
    setLoading(true);
    setErr("");
    try {
      const params = {};
      if (q) params.q = q;
      if (status) params.status = status;
      const { data } = await api.get("/bursaries", { params });
      setItems(data.items);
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
    setQ("");
    setStatus("");
    // Note: You might want to call load() here if you want immediate results
  };

  const hasFilters = q || status;

  /* --- Status Badge Styling --- */
  const getStatusBadge = (s) => {
    const maps = {
      open: {
        cls: "bg-green-50 text-green-700 border-green-200",
        icon: Clock,
        label: "Open for applications",
      },
      upcoming: {
        cls: "bg-blue-50 text-blue-700 border-blue-200",
        icon: Calendar,
        label: "Opening soon",
      },
      closed: {
        cls: "bg-slate-100 text-slate-600 border-slate-200",
        icon: AlertCircle,
        label: "Closed",
      },
      unpublished: {
        cls: "bg-slate-100 text-slate-600 border-slate-200",
        icon: AlertCircle,
        label: "Draft",
      },
    };
    return maps[s] || maps.closed;
  };

  /* --- Stats for banner --- */
  const openCount = useMemo(() => items.filter((i) => i.status === "open").length, [items]);

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-brand-600 to-brand-800 text-white p-6 sm:p-8 relative overflow-hidden shadow-sm">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <Wallet className="h-32 w-32" />
        </div>
        <div className="relative z-10">
          <h1 className="text-2xl font-bold">Bursary Opportunities</h1>
          <p className="text-brand-100 mt-1 max-w-lg">
            Browse available bursaries, check your eligibility, and submit applications directly through the portal.
          </p>
          <div className="mt-4 inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-3 py-1.5 rounded-lg text-sm font-medium border border-white/20">
            <CheckCircle2 className="h-4 w-4 text-green-300" />
            {openCount} programme{openCount !== 1 ? "s" : ""} currently open
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <form onSubmit={onSubmit} className="card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            className="input pl-9 pr-9"
            placeholder="Search by name, sponsor or description..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          {q && (
            <button
              type="button"
              onClick={() => setQ("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        <select
          className="input sm:w-44"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">All statuses</option>
          <option value="open">Open</option>
          <option value="upcoming">Upcoming</option>
          <option value="closed">Closed</option>
        </select>
        <button className="btn-primary">Filter</button>
      </form>

      {err && (
        <div className="rounded-xl bg-red-50 text-red-700 text-sm px-3 py-2 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {err}
        </div>
      )}

      {/* Results */}
      {loading ? (
        <div className="card p-12 text-center">
          <div className="h-6 w-6 rounded-full border-2 border-slate-200 border-t-brand-600 animate-spin mx-auto" />
          <div className="text-sm text-slate-500 mt-3">Searching bursaries…</div>
        </div>
      ) : items.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="h-16 w-16 rounded-2xl bg-slate-100 text-slate-400 grid place-items-center mx-auto mb-4">
            <Wallet className="h-7 w-7" />
          </div>
          <h3 className="font-semibold text-slate-900">No bursaries found</h3>
          <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
            {hasFilters 
              ? "Try adjusting your search terms or filters to find what you're looking for."
              : "There are no bursaries published at the moment. Check back later."}
          </p>
          {hasFilters && (
            <button onClick={clearFilters} className="btn-ghost mt-4">
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {items.map((b) => {
            const statusMap = getStatusBadge(b.status);
            const StatusIcon = statusMap.icon;

            return (
              <Link
                key={b.id}
                to={`/student/bursaries/${b.id}`}
                className="card p-0 overflow-hidden hover:shadow-lg hover:border-brand-200 transition group border border-slate-200 flex flex-col"
              >
                {/* Card Header (Status & Amount) */}
                <div className="px-5 py-3 border-b border-slate-100 bg-slate-50 flex items-center justify-between gap-2">
                  <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${statusMap.cls}`}>
                    <StatusIcon className="h-3 w-3" />
                    {statusMap.label}
                  </span>
                  {b.max_amount && (
                    <span className="text-xs font-bold text-slate-700">
                      Up to KES {Number(b.max_amount).toLocaleString()}
                    </span>
                  )}
                </div>

                {/* Card Body */}
                <div className="p-5 flex-1 flex flex-col">
                  <h3 className="font-semibold text-slate-900 text-base leading-tight group-hover:text-brand-700 transition">
                    {b.name}
                  </h3>
                  {b.sponsor && (
                    <div className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                      <ShieldCheck className="h-3 w-3" /> {b.sponsor}
                    </div>
                  )}
                  
                  {b.description && (
                    <p className="text-sm text-slate-600 mt-3 line-clamp-2 flex-1">
                      {b.description}
                    </p>
                  )}

                  {/* Card Footer (Dates) */}
                  <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <Calendar className="h-3.5 w-3.5" />
                      {b.close_date ? (
                        <>Closes <span className="font-medium text-slate-700">{new Date(b.close_date).toLocaleDateString()}</span></>
                      ) : (
                        "No deadline"
                      )}
                    </div>
                    <span className="text-brand-600 flex items-center gap-1 text-xs font-medium">
                      View <ArrowRight className="h-3 w-3 group-hover:translate-x-1 transition-transform" />
                    </span>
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