import { useEffect, useState } from "react";
import { Save, Users } from "lucide-react";
import { api } from "../../App";

const FIELDS = [
  { name: "father_name", label: "Father's name" },
  { name: "father_phone", label: "Father's phone" },
  { name: "mother_name", label: "Mother's name" },
  { name: "mother_phone", label: "Mother's phone" },
  { name: "guardian_name", label: "Guardian's name" },
  { name: "guardian_relationship", label: "Guardian relationship" },
  { name: "guardian_phone", label: "Guardian phone" },
  { name: "occupation", label: "Parent / Guardian occupation" },
  { name: "monthly_income", label: "Monthly household income (KES)", type: "number" },
  { name: "family_members", label: "Number of family members", type: "number" },
  { name: "siblings", label: "Number of siblings", type: "number" },
  { name: "siblings_in_school", label: "Siblings currently in school", type: "number" },
  { name: "orphan_status", label: "Orphan status", type: "select",
    options: ["", "Not an orphan", "Single orphan", "Double orphan", "Other"] },
];

export default function Family() {
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    api.get("/student/profile")
      .then(({ data }) => setForm(data.guardian || {}))
      .catch((e) => setToast({ type: "error", text: e.message }))
      .finally(() => setLoading(false));
  }, []);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setToast(null);
    try {
      const payload = {};
      for (const f of FIELDS) {
        payload[f.name] = form[f.name] === "" || form[f.name] === undefined ? null : form[f.name];
      }
      await api.put("/student/guardian", payload);
      setToast({ type: "success", text: "Family information saved." });
    } catch (err) {
      setToast({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="text-slate-500 text-sm">Loading family information…</div>;

  return (
    <div className="space-y-6 max-w-3xl">
      {toast && (
        <div className={`rounded-xl text-sm px-4 py-3 ${toast.type === "success" ? "bg-green-50 text-green-800" : "bg-red-50 text-red-700"}`}>
          {toast.text}
        </div>
      )}

      <div className="card">
        <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-100">
          <div className="h-10 w-10 rounded-xl bg-brand-50 text-brand-600 grid place-items-center">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-semibold text-slate-900">Family & guardian information</h2>
            <p className="text-xs text-slate-500">Helps bursary officers assess financial need.</p>
          </div>
        </div>

        <form onSubmit={onSubmit} className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {FIELDS.map((f) => (
            <div key={f.name}>
              <label className="label" htmlFor={f.name}>{f.label}</label>
              {f.type === "select" ? (
                <select id={f.name} name={f.name} className="input"
                        value={form[f.name] || ""} onChange={onChange}>
                  {f.options.map((o) => <option key={o} value={o}>{o || "—"}</option>)}
                </select>
              ) : (
                <input id={f.name} name={f.name}
                       type={f.type || "text"}
                       className="input"
                       value={form[f.name] ?? ""}
                       onChange={onChange} />
              )}
            </div>
          ))}
          <div className="sm:col-span-2 flex justify-end">
            <button type="submit" className="btn-primary" disabled={saving}>
              <Save className="h-4 w-4" /> {saving ? "Saving…" : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}