import { useEffect, useState, useMemo } from "react";
import {
  Save, User, MapPin, Phone, Calendar, CreditCard, Home,
  CheckCircle2, AlertCircle, Sparkles, Upload,
} from "lucide-react";
import { api, assetUrl, useAuth } from "../../App";

const SECTIONS = [
  {
    key: "identity",
    title: "Identity",
    description: "Your official identification details.",
    icon: User,
    color: "blue",
    fields: [
      { name: "dob", label: "Date of birth", type: "date", icon: Calendar, required: true },
      { name: "gender", label: "Gender", type: "select", options: ["", "Female", "Male", "Other"], required: true },
      { name: "id_number", label: "National ID number", icon: CreditCard },
      { name: "birth_cert_no", label: "Birth certificate number", icon: CreditCard },
    ],
  },
  {
    key: "location",
    title: "Location",
    description: "Where you currently live.",
    icon: MapPin,
    color: "purple",
    fields: [
      { name: "county", label: "County", required: true },
      { name: "sub_county", label: "Sub-county" },
      { name: "ward", label: "Ward" },
      { name: "village", label: "Village / Estate" },
      { name: "address", label: "Residential address", colSpan: 2 },
    ],
  },
  {
    key: "contact",
    title: "Contact",
    description: "Alternative way to reach you.",
    icon: Phone,
    color: "green",
    fields: [{ name: "alt_phone", label: "Alternative phone", colSpan: 2 }],
  },
];

const COLOR_MAP = {
  blue: { bg: "bg-blue-50", fg: "text-blue-600", bar: "bg-blue-500" },
  purple: { bg: "bg-purple-50", fg: "text-purple-600", bar: "bg-purple-500" },
  green: { bg: "bg-green-50", fg: "text-green-600", bar: "bg-green-500" },
};

function SectionProgress({ filled, total, color }) {
  const pct = total > 0 ? Math.round((filled / total) * 100) : 0;
  const c = COLOR_MAP[color];
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-16 rounded-full bg-slate-100 overflow-hidden">
        <div
          className={`h-full rounded-full ${c.bar} transition-all duration-500`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-[11px] text-slate-500 tabular-nums">{pct}%</span>
    </div>
  );
}

function Field({ field, value, onChange }) {
  const { name, label, type, options, required, icon: Icon, colSpan } = field;
  return (
    <div className={colSpan === 2 ? "sm:col-span-2" : ""}>
      <label className="label flex items-center gap-1" htmlFor={name}>
        {Icon && <Icon className="h-3 w-3 text-slate-400" />}
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {type === "select" ? (
        <select
          id={name}
          name={name}
          className="input"
          value={value || ""}
          onChange={onChange}
        >
          {options.map((o) => (
            <option key={o} value={o}>
              {o || "Select…"}
            </option>
          ))}
        </select>
      ) : (
        <input
          id={name}
          name={name}
          type={type || "text"}
          className="input"
          value={value || ""}
          onChange={onChange}
          placeholder={field.placeholder}
        />
      )}
    </div>
  );
}

export default function Biodata() {
  const { user, refresh } = useAuth();
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [toast, setToast] = useState(null);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    api
      .get("/student/profile")
      .then(({ data }) => setForm(data.student || {}))
      .catch((e) => setToast({ type: "error", text: e.message }))
      .finally(() => setLoading(false));
  }, []);

  const onChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setDirty(true);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setToast(null);
    try {
      const payload = {};
      for (const section of SECTIONS) {
        for (const f of section.fields)
          payload[f.name] = form[f.name] || null;
      }
      await api.put("/student/biodata", payload);
      setToast({ type: "success", text: "Biodata saved successfully." });
      setDirty(false);
    } catch (err) {
      setToast({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const fd = new FormData();
      fd.append("photo", file);
      const { data } = await api.post("/student/profile/photo", fd);
      setForm((f) => ({ ...f, photo_url: data.photo_url }));
      await refresh();
      setToast({ type: "success", text: "Photo updated." });
    } catch (err) {
      setToast({ type: "error", text: err.message });
    } finally {
      setUploadingPhoto(false);
      e.target.value = "";
    }
  };

  const sectionProgress = useMemo(() => {
    const result = {};
    for (const section of SECTIONS) {
      const filled = section.fields.filter((f) => form[f.name]).length;
      result[section.key] = { filled, total: section.fields.length };
    }
    return result;
  }, [form]);

  const totalFields = SECTIONS.reduce((acc, s) => acc + s.fields.length, 0);
  const totalFilled = SECTIONS.reduce(
    (acc, s) => acc + s.fields.filter((f) => form[f.name]).length,
    0
  );
  const overallPct = Math.round((totalFilled / totalFields) * 100);

  const initials = (user?.full_name || "S")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const photoSrc = form.photo_url ? assetUrl(`uploads/${form.photo_url}`) : null;

  if (loading)
    return (
      <div className="card p-12 text-center max-w-3xl">
        <div className="h-8 w-8 rounded-full border-2 border-slate-200 border-t-brand-600 animate-spin mx-auto" />
        <div className="text-sm text-slate-500 mt-4">Loading biodata…</div>
      </div>
    );

  return (
    <div className="space-y-6 max-w-3xl">
      {toast && (
        <div
          className={`rounded-xl text-sm px-4 py-3 flex items-center gap-2 ${
            toast.type === "success"
              ? "bg-green-50 text-green-800 border border-green-200"
              : "bg-red-50 text-red-700 border border-red-200"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          {toast.text}
        </div>
      )}

      {/* Header with photo */}
      <div className="card p-6">
        <div className="flex items-start gap-4">
          <div className="relative group shrink-0">
            <div className="h-16 w-16 rounded-2xl overflow-hidden bg-brand-100 text-brand-700 grid place-items-center text-xl font-semibold ring-4 ring-brand-50">
              {photoSrc ? (
                <img
                  src={photoSrc}
                  alt={user?.full_name || "Profile"}
                  className="h-full w-full object-cover"
                />
              ) : (
                initials
              )}
            </div>
            <label
              className="absolute inset-0 rounded-2xl bg-black/50 text-white text-[10px] font-medium grid place-items-center opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity"
              title="Change photo"
            >
              {uploadingPhoto ? "…" : <Upload className="h-4 w-4" />}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={handlePhotoUpload}
                disabled={uploadingPhoto}
              />
            </label>
          </div>

          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-bold text-slate-900">
              Personal Information
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Complete your profile to qualify for more bursaries.
            </p>

            <div className="mt-4 flex items-center gap-3">
              <div className="flex-1 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-brand-500 to-brand-700 transition-all duration-500"
                  style={{ width: `${overallPct}%` }}
                />
              </div>
              <span className="text-sm font-semibold text-slate-900 tabular-nums">
                {overallPct}%
              </span>
            </div>
            <div className="text-xs text-slate-500 mt-1.5">
              {totalFilled} of {totalFields} fields complete
            </div>
          </div>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={onSubmit} className="space-y-4">
        {SECTIONS.map((section) => {
          const c = COLOR_MAP[section.color];
          const Icon = section.icon;
          const prog = sectionProgress[section.key];

          return (
            <div key={section.key} className="card overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`h-10 w-10 rounded-xl grid place-items-center shrink-0 ${c.bg} ${c.fg}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-semibold text-slate-900">
                      {section.title}
                    </h2>
                    <p className="text-xs text-slate-500">
                      {section.description}
                    </p>
                  </div>
                </div>
                <SectionProgress
                  filled={prog.filled}
                  total={prog.total}
                  color={section.color}
                />
              </div>

              <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {section.fields.map((f) => (
                  <Field
                    key={f.name}
                    field={f}
                    value={form[f.name]}
                    onChange={onChange}
                  />
                ))}
              </div>
            </div>
          );
        })}

        <div className="card p-4 flex items-center justify-between gap-3 sticky bottom-4 z-10 backdrop-blur-md bg-white/90">
          <div className="flex items-center gap-2 text-sm text-slate-600">
            {dirty ? (
              <>
                <AlertCircle className="h-4 w-4 text-amber-500" />
                <span>Unsaved changes</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4 text-green-500" />
                <span>All changes saved</span>
              </>
            )}
          </div>
          <button
            type="submit"
            className="btn-primary"
            disabled={saving || !dirty}
          >
            <Save className="h-4 w-4" /> {saving ? "Saving…" : "Save changes"}
          </button>
        </div>
      </form>

      <div className="rounded-xl bg-brand-50 border border-brand-200 p-4 flex items-start gap-3">
        <Sparkles className="h-5 w-5 text-brand-600 shrink-0 mt-0.5" />
        <div className="text-sm text-brand-900">
          <div className="font-semibold">Why does this matter?</div>
          <p className="text-brand-700 mt-0.5">
            Bursary sponsors use this information to verify eligibility. Fields
            marked <span className="text-red-500 font-semibold">*</span> are
            required for most applications.
          </p>
        </div>
      </div>
    </div>
  );
}