import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  Save, ArrowLeft, Plus, X, Wallet, Calendar, ShieldCheck,
  FileText, CheckCircle2, AlertCircle, Building2, Target
} from "lucide-react";
import { api } from "../../App";

const LEVELS = ["High School", "College", "TVET", "University"];

const COMMON_DOCS = [
  "KCSE certificate",
  "Admission letter",
  "Fee structure",
  "National ID",
  "Birth certificate",
  "Recommendation letter",
];

export default function BursaryEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState({
    name: "",
    description: "",
    sponsor: "",
    eligibility: "",
    levels: [],
    required_documents: [],
    max_amount: "",
    open_date: "",
    close_date: "",
    is_published: false,
  });
  const [customDoc, setCustomDoc] = useState("");
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!isEdit) return;
    api.get(`/bursaries/admin/${id}`)
      .then(({ data }) => {
        const b = data.bursary;
        setForm({
          name: b.name || "",
          description: b.description || "",
          sponsor: b.sponsor || "",
          eligibility: b.eligibility || "",
          levels: b.levels || [],
          required_documents: b.required_documents || [],
          max_amount: b.max_amount ?? "",
          open_date: b.open_date || "",
          close_date: b.close_date || "",
          is_published: !!b.is_published,
        });
      })
      .catch((e) => setToast({ type: "error", text: e?.response?.data?.error || e.message }))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const onChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const toggleLevel = (lvl) =>
    setForm((f) => ({
      ...f,
      levels: f.levels.includes(lvl)
        ? f.levels.filter((x) => x !== lvl)
        : [...f.levels, lvl],
    }));

  const toggleDoc = (label) =>
    setForm((f) => ({
      ...f,
      required_documents: f.required_documents.includes(label)
        ? f.required_documents.filter((x) => x !== label)
        : [...f.required_documents, label],
    }));

  const addCustomDoc = () => {
    const v = customDoc.trim();
    if (!v) return;
    if (!form.required_documents.includes(v)) {
      setForm((f) => ({ ...f, required_documents: [...f.required_documents, v] }));
    }
    setCustomDoc("");
  };

  const removeDoc = (label) =>
    setForm((f) => ({
      ...f,
      required_documents: f.required_documents.filter((x) => x !== label),
    }));

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setToast(null);
    try {
      const payload = {
        ...form,
        max_amount: form.max_amount === "" ? null : Number(form.max_amount),
      };
      if (isEdit) {
        await api.put(`/bursaries/admin/${id}`, payload);
        setToast({ type: "success", text: "Bursary updated." });
      } else {
        await api.post("/bursaries/admin", payload);
        navigate("/admin/bursaries");
      }
    } catch (err) {
      setToast({ type: "error", text: err?.response?.data?.error || err.message });
    } finally {
      setSaving(false);
    }
  };

  if (loading)
    return (
      <div className="card p-12 text-center max-w-5xl mx-auto">
        <div className="h-6 w-6 rounded-full border-2 border-slate-200 border-t-brand-600 animate-spin mx-auto" />
        <div className="text-sm text-slate-500 mt-3">Loading bursary…</div>
      </div>
    );

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Link
          to="/admin/bursaries"
          className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" /> Back to bursaries
        </Link>
        <h1 className="text-xl font-bold text-slate-900">
          {isEdit ? "Edit bursary" : "New bursary"}
        </h1>
        <div className="w-24" />
      </div>

      {toast && (
        <div
          className={`rounded-xl text-sm px-4 py-3 flex items-center gap-2 ${
            toast.type === "success"
              ? "bg-green-50 text-green-800 border border-green-200"
              : "bg-red-50 text-red-700 border border-red-200"
          }`}
        >
          {toast.type === "success" ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
          {toast.text}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6 items-start">
        <form onSubmit={submit} className="space-y-6">
          <div className="card p-6 space-y-4">
            <div className="flex items-center gap-2 mb-2 pb-3 border-b border-slate-100">
              <Building2 className="h-5 w-5 text-brand-600" />
              <h2 className="font-semibold text-slate-900">Programme Details</h2>
            </div>
            
            <div>
              <label className="label">Bursary name *</label>
              <input
                name="name"
                className="input"
                value={form.name}
                onChange={onChange}
                required
                placeholder="e.g. 2024 Equity Wings to Fly"
              />
            </div>
            
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Sponsor</label>
                <input
                  name="sponsor"
                  className="input"
                  value={form.sponsor}
                  onChange={onChange}
                  placeholder="e.g. Equity Group Foundation"
                />
              </div>
              <div>
                <label className="label">Max amount (KES)</label>
                <input
                  name="max_amount"
                  type="number"
                  className="input"
                  value={form.max_amount}
                  onChange={onChange}
                  placeholder="e.g. 50000"
                />
              </div>
            </div>

            <div>
              <label className="label">Short description</label>
              <textarea
                name="description"
                className="input min-h-[80px]"
                value={form.description}
                onChange={onChange}
                placeholder="Briefly describe the bursary programme..."
              />
            </div>

            <div>
              <label className="label">Eligibility criteria</label>
              <textarea
                name="eligibility"
                className="input min-h-[80px]"
                value={form.eligibility}
                onChange={onChange}
                placeholder="Who is eligible to apply? e.g. Must be a continuing student..."
              />
            </div>
          </div>

          <div className="card p-6 space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <Target className="h-5 w-5 text-brand-600" />
              <h2 className="font-semibold text-slate-900">Target & Requirements</h2>
            </div>

            <div>
              <label className="label">Levels supported</label>
              <div className="flex flex-wrap gap-2">
                {LEVELS.map((lvl) => (
                  <button
                    type="button"
                    key={lvl}
                    onClick={() => toggleLevel(lvl)}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition ${
                      form.levels.includes(lvl)
                        ? "bg-brand-50 text-brand-700 border-brand-200 shadow-sm"
                        : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2">
              <label className="label">Required documents</label>
              <p className="text-xs text-slate-500 mb-3">
                Students must upload these specific documents to complete their application.
              </p>

              <div className="flex flex-wrap gap-2 mb-4">
                {COMMON_DOCS.map((doc) => (
                  <button
                    type="button"
                    key={doc}
                    onClick={() => toggleDoc(doc)}
                    className={`px-3 py-1.5 rounded-lg text-sm border transition ${
                      form.required_documents.includes(doc)
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200 shadow-sm"
                        : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    {doc}
                  </button>
                ))}
              </div>

              <div className="flex gap-2">
                <input
                  className="input flex-1"
                  placeholder="Or type a custom document name…"
                  value={customDoc}
                  onChange={(e) => setCustomDoc(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addCustomDoc();
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={addCustomDoc}
                  className="btn-ghost bg-slate-100 hover:bg-slate-200"
                  disabled={!customDoc.trim()}
                >
                  <Plus className="h-4 w-4" /> Add
                </button>
              </div>

              {form.required_documents.length > 0 && (
                <div className="mt-4 p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-[11px] font-medium text-slate-500 mb-2 uppercase tracking-wide">Currently Required</div>
                  <div className="flex flex-wrap gap-2">
                    {form.required_documents.map((doc) => (
                      <span
                        key={doc}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-slate-200 px-2.5 py-1 text-sm text-slate-700 shadow-sm"
                      >
                        <FileText className="h-3.5 w-3.5 text-slate-400" />
                        {doc}
                        <button
                          type="button"
                          onClick={() => removeDoc(doc)}
                          className="ml-1 text-slate-400 hover:text-red-600 transition"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="grid sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="label">Opening date</label>
                <input
                  name="open_date"
                  type="date"
                  className="input"
                  value={form.open_date}
                  onChange={onChange}
                />
              </div>
              <div>
                <label className="label">Closing date</label>
                <input
                  name="close_date"
                  type="date"
                  className="input"
                  value={form.close_date}
                  onChange={onChange}
                />
              </div>
            </div>
          </div>

          {/* NEW: Publish Toggle */}
          <div className="card p-5 flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-slate-900">Publish to Students</h3>
              <p className="text-sm text-slate-500">
                {form.is_published 
                  ? "This bursary is visible on the student dashboard." 
                  : "This is a draft. Students cannot see or apply to it."}
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                className="sr-only peer"
                checked={form.is_published}
                onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
              />
              <div className="w-11 h-6 bg-slate-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-600"></div>
            </label>
          </div>

          <div className="flex justify-end sticky bottom-4 z-10">
            <button type="submit" className="btn-primary shadow-lg" disabled={saving}>
              <Save className="h-4 w-4" />{" "}
              {saving ? "Saving…" : isEdit ? "Save changes" : "Create bursary"}
            </button>
          </div>
        </form>

        <div className="hidden lg:block sticky top-6">
          <div className="flex items-center justify-between mb-3 px-1">
            <h3 className="text-sm font-semibold text-slate-900">Live Preview</h3>
            <span className="text-[10px] uppercase tracking-wide font-medium text-slate-400">Student View</span>
          </div>
          
          <div className="card p-5 border-2 border-brand-100/50">
            <div className="flex items-center justify-between gap-2 flex-wrap mb-3">
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${
                form.is_published 
                  ? "bg-green-50 text-green-700 border-green-200" 
                  : "bg-slate-100 text-slate-600 border-slate-200"
              }`}>
                {form.is_published ? "Open" : "Draft"}
              </span>
              {form.max_amount && (
                <span className="text-xs font-semibold text-slate-700">
                  Up to KES {Number(form.max_amount).toLocaleString()}
                </span>
              )}
            </div>

            <h2 className="text-lg font-bold text-slate-900 leading-tight">
              {form.name || "Bursary Name"}
            </h2>
            {form.sponsor && <p className="text-sm text-slate-600 mt-0.5">{form.sponsor}</p>}
            
            {form.description && (
              <p className="mt-3 text-sm text-slate-700 line-clamp-3">
                {form.description}
              </p>
            )}

            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-slate-50 p-3">
                <div className="text-[10px] text-slate-500 uppercase">Levels</div>
                <div className="mt-1 flex flex-wrap gap-1">
                  {form.levels.length === 0 ? (
                    <span className="text-xs text-slate-500">All levels</span>
                  ) : (
                    form.levels.map((l) => (
                      <span key={l} className="text-[10px] bg-white border border-slate-200 px-1.5 py-0.5 rounded text-slate-700">
                        {l}
                      </span>
                    ))
                  )}
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <div className="text-[10px] text-slate-500 uppercase">Deadline</div>
                <div className="mt-1 text-xs font-medium text-slate-900 flex items-center gap-1">
                  <Calendar className="h-3 w-3 text-slate-400" />
                  {form.close_date ? new Date(form.close_date).toLocaleDateString() : "—"}
                </div>
              </div>
            </div>

            {form.required_documents.length > 0 && (
              <div className="mt-4 pt-4 border-t border-slate-100">
                <div className="text-xs font-semibold text-slate-900 mb-2 flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-brand-600" /> Required Documents
                </div>
                <ul className="text-xs text-slate-600 space-y-1.5">
                  {form.required_documents.map((d) => (
                    <li key={d} className="flex items-center gap-1.5">
                      <FileText className="h-3 w-3 text-slate-400 shrink-0" /> {d}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            
            <div className="mt-5 pt-4 border-t border-slate-100">
               <div className="w-full py-2 bg-brand-50 text-brand-700 text-center rounded-lg text-xs font-medium border border-brand-100">
                 Apply Now (Preview)
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}