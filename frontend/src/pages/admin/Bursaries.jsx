import { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  Plus, Wallet, Pencil, Trash2, CheckCircle2, FileEdit,
  AlertCircle, Calendar, ShieldCheck, ArrowUpRight, Award,
  ToggleLeft, ToggleRight // Added for publish button
} from "lucide-react";
import { api } from "../../App";

export default function Bursaries() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [confirmDel, setConfirmDel] = useState(null);

  const load = async () => {
    setLoading(true);
    setErr("");
    try {
      const { data } = await api.get("/bursaries/admin");
      setItems(data.items);
    } catch (e) {
      setErr(e?.response?.data?.error || e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const onDelete = async (id) => {
    try {
      await api.delete(`/bursaries/admin/${id}`);
      setConfirmDel(null);
      await load();
    } catch (e) {
      setErr(e?.response?.data?.error || e.message);
    }
  };

  const togglePublish = async (b) => {
    try {
      await api.put(`/bursaries/admin/${b.id}`, { is_published: !b.is_published });
      await load();
    } catch (e) {
      setErr(e?.response?.data?.error || e.message);
    }
  };

  /* --- Stats calculation --- */
  const stats = useMemo(() => {
    const total = items.length;
    const published = items.filter((b) => b.is_published).length;
    const drafts = total - published;
    const withDocs = items.filter((b) => b.required_documents?.length > 0).length;
    return { total, published, drafts, withDocs };
  }, [items]);

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Bursary programmes</h2>
          <p className="text-sm text-slate-500">Manage your bursary catalog and requirements.</p>
        </div>
        <Link to="/admin/bursaries/new" className="btn-primary">
          <Plus className="h-4 w-4" /> New bursary
        </Link>
      </div>

      {err && (
        <div className="rounded-xl bg-red-50 text-red-700 text-sm px-3 py-2 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {err}
        </div>
      )}

      {/* Stats Strip */}
      {!loading && items.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="card p-4 flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-brand-50 text-brand-600 grid place-items-center">
              <Wallet className="h-4 w-4" />
            </div>
            <div>
              <div className="text-lg font-bold text-slate-900 tabular-nums">{stats.total}</div>
              <div className="text-[11px] text-slate-500">Total programmes</div>
            </div>
          </div>
          <div className="card p-4 flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-green-50 text-green-600 grid place-items-center">
              <CheckCircle2 className="h-4 w-4" />
            </div>
            <div>
              <div className="text-lg font-bold text-slate-900 tabular-nums">{stats.published}</div>
              <div className="text-[11px] text-slate-500">Published</div>
            </div>
          </div>
          <div className="card p-4 flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-amber-50 text-amber-600 grid place-items-center">
              <FileEdit className="h-4 w-4" />
            </div>
            <div>
              <div className="text-lg font-bold text-slate-900 tabular-nums">{stats.drafts}</div>
              <div className="text-[11px] text-slate-500">Drafts</div>
            </div>
          </div>
          <div className="card p-4 flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-purple-50 text-purple-600 grid place-items-center">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <div>
              <div className="text-lg font-bold text-slate-900 tabular-nums">{stats.withDocs}</div>
              <div className="text-[11px] text-slate-500">With requirements</div>
            </div>
          </div>
        </div>
      )}

      {/* List */}
      {loading ? (
        <div className="card p-12 text-center">
          <div className="h-6 w-6 rounded-full border-2 border-slate-200 border-t-brand-600 animate-spin mx-auto" />
          <div className="text-sm text-slate-500 mt-3">Loading programmes…</div>
        </div>
      ) : items.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="h-16 w-16 rounded-2xl bg-brand-50 text-brand-600 grid place-items-center mx-auto mb-4">
            <Wallet className="h-7 w-7" />
          </div>
          <h3 className="font-semibold text-slate-900">No bursaries created yet</h3>
          <p className="text-sm text-slate-500 mt-1 mb-5 max-w-sm mx-auto">
            Create your first bursary programme to start accepting student applications.
          </p>
          <Link to="/admin/bursaries/new" className="btn-primary">
            <Plus className="h-4 w-4" /> Create bursary
          </Link>
        </div>
      ) : (
        <div className="grid gap-3">
          {items.map((b) => (
            <div
              key={b.id}
              className="card p-5 flex flex-col sm:flex-row sm:items-start gap-4 group hover:shadow-md transition"
            >
              {/* Main Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-2">
                  {b.is_published ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-green-50 text-green-700 border border-green-200">
                      <span className="h-1.5 w-1.5 rounded-full bg-green-500" /> Published
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                      <span className="h-1.5 w-1.5 rounded-full bg-slate-400" /> Draft
                    </span>
                  )}
                  {b.max_amount && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-brand-50 text-brand-700 border border-brand-100">
                      <Award className="h-3 w-3" /> Up to KES {Number(b.max_amount).toLocaleString()}
                    </span>
                  )}
                </div>

                <h3 className="text-base font-semibold text-slate-900 truncate">
                  {b.name}
                </h3>
                {b.sponsor && <div className="text-sm text-slate-600 mt-0.5">{b.sponsor}</div>}

                <div className="flex flex-wrap gap-x-4 gap-y-2 mt-3">
                  <div className="text-xs text-slate-500 flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5" />
                    {b.open_date ? new Date(b.open_date).toLocaleDateString() : "—"}
                    {" → "}
                    {b.close_date ? new Date(b.close_date).toLocaleDateString() : "—"}
                  </div>
                </div>

                {b.required_documents?.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {b.required_documents.map((doc, i) => (
                      <span key={i} className="px-2 py-1 rounded bg-slate-100 text-[11px] text-slate-600 border border-slate-200">
                        {doc}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex sm:flex-col gap-2 shrink-0 sm:border-l sm:border-slate-100 sm:pl-4 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                
                <button
                  onClick={() => togglePublish(b)}
                  className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                    b.is_published 
                      ? "text-amber-600 hover:bg-amber-50" 
                      : "text-green-600 hover:bg-green-50"
                  }`}
                >
                  {b.is_published ? <ToggleRight className="h-3.5 w-3.5" /> : <ToggleLeft className="h-3.5 w-3.5" />}
                  {b.is_published ? "Unpublish" : "Publish"}
                </button>

                <Link
                  to={`/admin/bursaries/${b.id}`}
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-brand-600 hover:bg-brand-50 transition"
                >
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </Link>
                <button
                  onClick={() => setConfirmDel(b)}
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-red-600 hover:bg-red-50 transition"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete Confirmation */}
      {confirmDel && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 grid place-items-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <div className="flex items-center gap-3 mb-3">
              <div className="h-10 w-10 rounded-xl bg-red-50 text-red-600 grid place-items-center">
                <AlertCircle className="h-5 w-5" />
              </div>
              <h3 className="font-semibold text-slate-900">Delete bursary?</h3>
            </div>
            <p className="text-sm text-slate-600 mb-5">
              <b>{confirmDel.name}</b> will be permanently removed. Any student applications
              linked to this bursary will also be deleted.
            </p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setConfirmDel(null)} className="btn-ghost">
                Cancel
              </button>
              <button onClick={() => onDelete(confirmDel.id)} className="btn-danger">
                <Trash2 className="h-4 w-4" /> Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}