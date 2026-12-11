import { useEffect, useState } from "react";
import {
  Award, Plus, Trash2, X, Calendar, Building2, Hash,
  GraduationCap, BookOpen, Trophy, Laptop, Sparkles, FileText,
  AlertCircle,
} from "lucide-react";
import { api } from "../../App";

const CATEGORIES = [
  { value: "KCPE", icon: BookOpen, color: "amber" },
  { value: "KCSE", icon: GraduationCap, color: "amber" },
  { value: "Certificate", icon: Award, color: "blue" },
  { value: "Diploma", icon: BookOpen, color: "purple" },
  { value: "Degree", icon: GraduationCap, color: "purple" },
  { value: "Professional qualification", icon: Trophy, color: "green" },
  { value: "Technical qualification", icon: Trophy, color: "green" },
  { value: "Computer certification", icon: Laptop, color: "pink" },
  { value: "Short course", icon: Sparkles, color: "slate" },
  { value: "Other", icon: FileText, color: "slate" },
];

const COLOR_MAP = {
  amber: { bg: "bg-amber-50", fg: "text-amber-600", border: "border-amber-200" },
  blue: { bg: "bg-blue-50", fg: "text-blue-600", border: "border-blue-200" },
  purple: { bg: "bg-purple-50", fg: "text-purple-600", border: "border-purple-200" },
  green: { bg: "bg-green-50", fg: "text-green-600", border: "border-green-200" },
  pink: { bg: "bg-pink-50", fg: "text-pink-600", border: "border-pink-200" },
  slate: { bg: "bg-slate-100", fg: "text-slate-600", border: "border-slate-200" },
};

function getCategoryMeta(categoryName) {
  return (
    CATEGORIES.find((c) => c.value === categoryName) || CATEGORIES[CATEGORIES.length - 1]
  );
}

const EMPTY = {
  name: "",
  institution: "",
  category: "Certificate",
  year: "",
  cert_number: "",
};

/* ---------- Modal ---------- */
function Modal({ open, onClose, onSave, initial }) {
  const [form, setForm] = useState(initial || EMPTY);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    setForm(initial || EMPTY);
    setErr("");
  }, [initial, open]);

  if (!open) return null;

  const onChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    setSaving(true);
    try {
      await onSave(form);
      onClose();
    } catch (ex) {
      setErr(ex.message);
    } finally {
      setSaving(false);
    }
  };

  const selectedCategory = getCategoryMeta(form.category);
  const CategoryIcon = selectedCategory.icon;
  const catColors = COLOR_MAP[selectedCategory.color];

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 grid place-items-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        {/* header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 sticky top-0 bg-white rounded-t-2xl z-10">
          <div className="flex items-center gap-3">
            <div
              className={`h-10 w-10 rounded-xl grid place-items-center ${catColors.bg} ${catColors.fg}`}
            >
              <CategoryIcon className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-900">Add qualification</h3>
              <p className="text-xs text-slate-500">
                Add a certificate, diploma, or degree.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={submit} className="p-5 space-y-4">
          <div>
            <label className="label">Qualification name *</label>
            <input
              name="name"
              className="input"
              value={form.name}
              onChange={onChange}
              required
              placeholder="e.g. Kenya Certificate of Secondary Education"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Category</label>
              <select
                name="category"
                className="input"
                value={form.category}
                onChange={onChange}
              >
                {CATEGORIES.map((c) => (
                  <option key={c.value}>{c.value}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">
                <Calendar className="h-3 w-3 inline mr-1 -mt-0.5" />
                Year obtained
              </label>
              <input
                name="year"
                type="number"
                className="input"
                value={form.year || ""}
                onChange={onChange}
                placeholder="2023"
              />
            </div>
          </div>

          <div>
            <label className="label">
              <Building2 className="h-3 w-3 inline mr-1 -mt-0.5" />
              Issuing institution
            </label>
            <input
              name="institution"
              className="input"
              value={form.institution || ""}
              onChange={onChange}
              placeholder="e.g. Kenya National Examinations Council"
            />
          </div>

          <div>
            <label className="label">
              <Hash className="h-3 w-3 inline mr-1 -mt-0.5" />
              Certificate number
            </label>
            <input
              name="cert_number"
              className="input"
              value={form.cert_number || ""}
              onChange={onChange}
              placeholder="Optional reference number"
            />
          </div>

          {err && (
            <div className="rounded-xl bg-red-50 text-red-700 text-sm px-3 py-2">
              {err}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button type="button" onClick={onClose} className="btn-ghost">
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? "Saving…" : "Add qualification"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ---------- Qualification card ---------- */
function QualificationCard({ item, onDelete }) {
  const meta = getCategoryMeta(item.category);
  const Icon = meta.icon;
  const colors = COLOR_MAP[meta.color];

  return (
    <div className="card p-5 group hover:shadow-md transition relative overflow-hidden">
      {/* accent line */}
      <div
        className={`absolute top-0 left-0 right-0 h-0.5 ${colors.bg}`}
        style={{ background: colors.fg.replace("text-", "bg-") }}
      />

      <div className="flex items-start gap-3">
        <div
          className={`h-11 w-11 rounded-xl grid place-items-center shrink-0 ${colors.bg} ${colors.fg}`}
        >
          <Icon className="h-5 w-5" />
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-slate-900 text-sm leading-snug">
            {item.name}
          </h3>

          <div className="flex items-center gap-1.5 mt-1">
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium ${colors.bg} ${colors.fg} border ${colors.border}`}
            >
              {item.category}
            </span>
          </div>

          {item.institution && (
            <div className="text-xs text-slate-500 mt-2 truncate">
              {item.institution}
            </div>
          )}

          <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2 text-[11px] text-slate-500">
            {item.year && (
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {item.year}
              </span>
            )}
            {item.cert_number && (
              <span className="inline-flex items-center gap-1 font-mono">
                <Hash className="h-3 w-3" />
                {item.cert_number}
              </span>
            )}
          </div>
        </div>

        <button
          onClick={() => onDelete(item)}
          className="p-2 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 transition opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
          title="Delete"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

/* ---------- Main page ---------- */
export default function Qualifications() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [err, setErr] = useState("");
  const [confirmDel, setConfirmDel] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/student/qualifications");
      setItems(data.items);
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const onSave = async (form) => {
    await api.post("/student/qualifications", form);
    await load();
  };

  const onDelete = async (id) => {
    await api.delete(`/student/qualifications/${id}`);
    setConfirmDel(null);
    await load();
  };

  /* count by category */
  const categoryCount = items.reduce((acc, it) => {
    acc[it.category] = (acc[it.category] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-6 max-w-4xl">
      {/* header */}
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Qualifications & certificates
          </h2>
          <p className="text-sm text-slate-500">
            {items.length === 0
              ? "Optional but recommended — strengthens your application."
              : `${items.length} qualification${items.length !== 1 ? "s" : ""} on your profile.`}
          </p>
        </div>
        <button onClick={() => setOpen(true)} className="btn-primary">
          <Plus className="h-4 w-4" /> Add qualification
        </button>
      </div>

      {err && (
        <div className="rounded-xl bg-red-50 text-red-700 text-sm px-3 py-2">
          {err}
        </div>
      )}

      {loading ? (
        <div className="card p-8 text-center">
          <div className="h-6 w-6 rounded-full border-2 border-slate-200 border-t-brand-600 animate-spin mx-auto" />
          <div className="text-sm text-slate-500 mt-3">Loading…</div>
        </div>
      ) : items.length === 0 ? (
        <div className="card p-10 text-center">
          <div className="h-16 w-16 rounded-2xl bg-brand-50 text-brand-600 grid place-items-center mx-auto mb-4">
            <Award className="h-7 w-7" />
          </div>
          <h3 className="font-semibold text-slate-900">No qualifications yet</h3>
          <p className="text-sm text-slate-500 mt-1 mb-5 max-w-sm mx-auto">
            Add your KCSE certificate, diplomas, degrees, and professional
            certifications. Bursary sponsors use these to verify your academic
            background.
          </p>
          <button onClick={() => setOpen(true)} className="btn-primary">
            <Plus className="h-4 w-4" /> Add your first qualification
          </button>
        </div>
      ) : (
        <>
          {/* category summary chips */}
          {Object.keys(categoryCount).length > 0 && (
            <div className="flex flex-wrap gap-2">
              {Object.entries(categoryCount).map(([cat, count]) => {
                const meta = getCategoryMeta(cat);
                const colors = COLOR_MAP[meta.color];
                const Icon = meta.icon;
                return (
                  <div
                    key={cat}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${colors.bg} ${colors.fg} border ${colors.border}`}
                  >
                    <Icon className="h-3 w-3" />
                    {cat}
                    <span className="ml-0.5 px-1.5 rounded-full bg-white/60 text-[10px] font-bold">
                      {count}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {/* grid of qualification cards */}
          <div className="grid gap-3 sm:grid-cols-2">
            {items.map((it) => (
              <QualificationCard
                key={it.id}
                item={it}
                onDelete={(item) => setConfirmDel(item)}
              />
            ))}
          </div>
        </>
      )}

      <Modal open={open} onClose={() => setOpen(false)} onSave={onSave} />

      {/* delete confirmation */}
      {confirmDel && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 grid place-items-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <div className="flex items-center gap-3 mb-3">
              <div className="h-10 w-10 rounded-xl bg-red-50 text-red-600 grid place-items-center">
                <AlertCircle className="h-5 w-5" />
              </div>
              <h3 className="font-semibold text-slate-900">
                Delete qualification?
              </h3>
            </div>
            <p className="text-sm text-slate-600 mb-5">
              <b>{confirmDel.name}</b> will be permanently removed from your
              profile.
            </p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setConfirmDel(null)} className="btn-ghost">
                Cancel
              </button>
              <button
                onClick={() => onDelete(confirmDel.id)}
                className="btn-danger"
              >
                <Trash2 className="h-4 w-4" /> Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}