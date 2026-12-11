import { useEffect, useState } from "react";
import {
  GraduationCap, Plus, Pencil, Trash2, X, Calendar, MapPin,
  Building2, BookOpen, Hash, Award, TrendingUp, CheckCircle2,
  Clock, XCircle, BookMarked,
} from "lucide-react";
import { api } from "../../App";

const LEVELS = ["High School", "College", "TVET", "University"];
const STATUS = ["Currently studying", "Completed", "Discontinued"];

const STATUS_STYLES = {
  "Currently studying": {
    badge: "bg-blue-50 text-blue-700 border-blue-200",
    icon: Clock,
    dot: "bg-blue-500",
  },
  Completed: {
    badge: "bg-green-50 text-green-700 border-green-200",
    icon: CheckCircle2,
    dot: "bg-green-500",
  },
  Discontinued: {
    badge: "bg-red-50 text-red-700 border-red-200",
    icon: XCircle,
    dot: "bg-red-500",
  },
};

const EMPTY = {
  level: "University",
  institution: "",
  location: "",
  course: "",
  admission_no: "",
  start_year: "",
  end_year: "",
  status: "Currently studying",
  qualification: "",
  grade: "",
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

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 grid place-items-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 sticky top-0 bg-white rounded-t-2xl z-10">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-brand-50 text-brand-600 grid place-items-center">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-900">
                {initial?.id ? "Edit education" : "Add education"}
              </h3>
              <p className="text-xs text-slate-500">
                {initial?.id
                  ? "Update this record."
                  : "Add a school, college, or university."}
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

        <form onSubmit={submit} className="p-5 space-y-5">
          {/* Institution section */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Building2 className="h-4 w-4 text-slate-400" />
              <h4 className="text-sm font-semibold text-slate-700">Institution</h4>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="label">Institution name *</label>
                <input
                  name="institution"
                  className="input"
                  value={form.institution}
                  onChange={onChange}
                  required
                  placeholder="e.g. University of Nairobi"
                />
              </div>
              <div>
                <label className="label">
                  <MapPin className="h-3 w-3 inline mr-1 -mt-0.5" />
                  Location
                </label>
                <input
                  name="location"
                  className="input"
                  value={form.location || ""}
                  onChange={onChange}
                  placeholder="City, town"
                />
              </div>
              <div>
                <label className="label">Level</label>
                <select
                  name="level"
                  className="input"
                  value={form.level}
                  onChange={onChange}
                >
                  {LEVELS.map((l) => (
                    <option key={l}>{l}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Programme section */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <BookOpen className="h-4 w-4 text-slate-400" />
              <h4 className="text-sm font-semibold text-slate-700">Programme</h4>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Course / programme</label>
                <input
                  name="course"
                  className="input"
                  value={form.course || ""}
                  onChange={onChange}
                  placeholder="e.g. BSc Computer Science"
                />
              </div>
              <div>
                <label className="label">
                  <Hash className="h-3 w-3 inline mr-1 -mt-0.5" />
                  Admission number
                </label>
                <input
                  name="admission_no"
                  className="input"
                  value={form.admission_no || ""}
                  onChange={onChange}
                />
              </div>
              <div>
                <label className="label">Status</label>
                <select
                  name="status"
                  className="input"
                  value={form.status}
                  onChange={onChange}
                >
                  {STATUS.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Qualification awarded</label>
                <input
                  name="qualification"
                  className="input"
                  value={form.qualification || ""}
                  onChange={onChange}
                  placeholder="e.g. Bachelor of Science"
                />
              </div>
            </div>
          </div>

          {/* Timeline section */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Calendar className="h-4 w-4 text-slate-400" />
              <h4 className="text-sm font-semibold text-slate-700">Timeline</h4>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="label">Start year</label>
                <input
                  name="start_year"
                  type="number"
                  className="input"
                  value={form.start_year || ""}
                  onChange={onChange}
                  placeholder="2021"
                />
              </div>
              <div>
                <label className="label">Completion year</label>
                <input
                  name="end_year"
                  type="number"
                  className="input"
                  value={form.end_year || ""}
                  onChange={onChange}
                  placeholder="2025"
                />
              </div>
              <div>
                <label className="label">
                  <Award className="h-3 w-3 inline mr-1 -mt-0.5" />
                  Grade / score
                </label>
                <input
                  name="grade"
                  className="input"
                  value={form.grade || ""}
                  onChange={onChange}
                  placeholder="e.g. First Class"
                />
              </div>
            </div>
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
              {saving ? "Saving…" : initial?.id ? "Save changes" : "Add record"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ---------- Record card ---------- */
function RecordCard({ item, onEdit, onDelete, isLast }) {
  const status = STATUS_STYLES[item.status] || STATUS_STYLES["Currently studying"];
  const StatusIcon = status.icon;

  return (
    <div className="relative flex gap-4">
      {/* timeline dot + line */}
      <div className="flex flex-col items-center shrink-0">
        <div
          className={`h-10 w-10 rounded-xl grid place-items-center bg-brand-50 text-brand-600 ring-4 ring-white shadow-sm`}
        >
          <GraduationCap className="h-5 w-5" />
        </div>
        {!isLast && <div className="w-0.5 flex-1 bg-slate-200 my-2" />}
      </div>

      {/* card */}
      <div className="flex-1 card p-5 mb-4 group hover:shadow-md transition">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-2">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700">
                {item.level}
              </span>
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${status.badge}`}
              >
                <StatusIcon className="h-3 w-3" />
                {item.status}
              </span>
            </div>

            <h3 className="font-semibold text-slate-900 text-base">
              {item.institution}
            </h3>

            {item.course && (
              <div className="flex items-center gap-1.5 text-sm text-slate-600 mt-1">
                <BookMarked className="h-3.5 w-3.5 shrink-0" />
                {item.course}
              </div>
            )}

            <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {item.start_year || "?"} – {item.end_year || "present"}
              </span>
              {item.location && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {item.location}
                </span>
              )}
              {item.grade && (
                <span className="inline-flex items-center gap-1">
                  <Award className="h-3 w-3" />
                  {item.grade}
                </span>
              )}
            </div>
          </div>

          <div className="flex gap-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => onEdit(item)}
              className="p-2 rounded-lg text-slate-500 hover:bg-brand-50 hover:text-brand-700 transition"
              title="Edit"
            >
              <Pencil className="h-4 w-4" />
            </button>
            <button
              onClick={() => onDelete(item)}
              className="p-2 rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600 transition"
              title="Delete"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Main page ---------- */
export default function Education() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirmDel, setConfirmDel] = useState(null);
  const [err, setErr] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/student/education");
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
    if (editing?.id) {
      await api.put(`/student/education/${editing.id}`, form);
    } else {
      await api.post("/student/education", form);
    }
    await load();
  };

  const onDelete = async (id) => {
    await api.delete(`/student/education/${id}`);
    setConfirmDel(null);
    await load();
  };

  /* sort by start_year desc, undefined last */
  const sorted = [...items].sort((a, b) => (b.start_year || 0) - (a.start_year || 0));

  /* current institution (most recent "Currently studying") */
  const current = items.find((it) => it.status === "Currently studying");

  return (
    <div className="space-y-6 max-w-3xl">
      {/* header */}
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Education history</h2>
          <p className="text-sm text-slate-500">
            {items.length} record{items.length !== 1 ? "s" : ""} ·{" "}
            {current ? `Currently at ${current.institution}` : "No current institution"}
          </p>
        </div>
        <button
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
          className="btn-primary"
        >
          <Plus className="h-4 w-4" /> Add education
        </button>
      </div>

      {err && (
        <div className="rounded-xl bg-red-50 text-red-700 text-sm px-3 py-2">{err}</div>
      )}

      {loading ? (
        <div className="card p-8 text-center">
          <div className="h-6 w-6 rounded-full border-2 border-slate-200 border-t-brand-600 animate-spin mx-auto" />
          <div className="text-sm text-slate-500 mt-3">Loading records…</div>
        </div>
      ) : items.length === 0 ? (
        <div className="card p-10 text-center">
          <div className="h-16 w-16 rounded-2xl bg-brand-50 text-brand-600 grid place-items-center mx-auto mb-4">
            <GraduationCap className="h-7 w-7" />
          </div>
          <h3 className="font-semibold text-slate-900">No education records yet</h3>
          <p className="text-sm text-slate-500 mt-1 mb-5 max-w-sm mx-auto">
            Add every school, college, or university you've attended. This helps
            bursary sponsors verify your academic background.
          </p>
          <button
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
            className="btn-primary"
          >
            <Plus className="h-4 w-4" /> Add your first record
          </button>
        </div>
      ) : (
        <div className="mt-2">
          {sorted.map((it, i) => (
            <RecordCard
              key={it.id}
              item={it}
              isLast={i === sorted.length - 1}
              onEdit={(item) => {
                setEditing(item);
                setModalOpen(true);
              }}
              onDelete={(item) => setConfirmDel(item)}
            />
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={onSave}
        initial={editing}
      />

      {confirmDel && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 grid place-items-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <div className="flex items-center gap-3 mb-3">
              <div className="h-10 w-10 rounded-xl bg-red-50 text-red-600 grid place-items-center">
                <Trash2 className="h-5 w-5" />
              </div>
              <h3 className="font-semibold text-slate-900">
                Delete education record?
              </h3>
            </div>
            <p className="text-sm text-slate-600 mb-5">
              <b>{confirmDel.institution}</b> will be permanently removed from
              your profile.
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