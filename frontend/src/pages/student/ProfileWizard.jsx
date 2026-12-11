import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CheckCircle2, ChevronLeft, ChevronRight, Save,
  User, GraduationCap, Award, Sparkles, FolderOpen, ClipboardCheck,
  ArrowRight, AlertCircle, Plus, ExternalLink, MapPin, Calendar,
  TrendingUp, FileText, BookOpen, Trophy, Upload, Sparkles as Sparkle,
} from "lucide-react";
import { api, assetUrl, useAuth } from "../../App";

const STEPS = [
  { key: "personal", label: "Personal", title: "Personal Information", desc: "Basic details used to match you with bursaries.", icon: User, color: "blue" },
  { key: "education", label: "Education", title: "Education History", desc: "Your current and past institutions.", icon: GraduationCap, color: "purple" },
  { key: "qualifications", label: "Qualifications", title: "Qualifications", desc: "Academic and professional certificates.", icon: Award, color: "amber" },
  { key: "skills", label: "Skills", title: "Skills & Achievements", desc: "What makes you stand out.", icon: Sparkles, color: "pink" },
  { key: "documents", label: "Documents", title: "Supporting Documents", desc: "KCSE, admission letter, fee structure.", icon: FolderOpen, color: "green" },
  { key: "review", label: "Review", title: "Review & Finish", desc: "Check your profile before submitting.", icon: ClipboardCheck, color: "slate" },
];

const COLOR_MAP = {
  blue: { bg: "bg-blue-50", fg: "text-blue-600", ring: "ring-blue-100", grad: "from-blue-500 to-blue-700" },
  purple: { bg: "bg-purple-50", fg: "text-purple-600", ring: "ring-purple-100", grad: "from-purple-500 to-purple-700" },
  amber: { bg: "bg-amber-50", fg: "text-amber-600", ring: "ring-amber-100", grad: "from-amber-500 to-amber-700" },
  pink: { bg: "bg-pink-50", fg: "text-pink-600", ring: "ring-pink-100", grad: "from-pink-500 to-pink-700" },
  green: { bg: "bg-green-50", fg: "text-green-600", ring: "ring-green-100", grad: "from-green-500 to-green-700" },
  slate: { bg: "bg-slate-50", fg: "text-slate-600", ring: "ring-slate-100", grad: "from-slate-500 to-slate-700" },
};

function ProgressRail({ step, steps }) { /* unchanged — copy from your file */ }
function StepHeader({ step, steps, pct }) { /* unchanged — copy from your file */ }
function StatTile({ icon: Icon, label, value, hint, tone = "slate" }) { /* unchanged */ }
function EmptyCard({ icon: Icon, title, sub, action, actionLabel, tone = "slate" }) { /* unchanged */ }

export default function ProfileWizard() {
  const navigate = useNavigate();
  const { user, refresh } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [toast, setToast] = useState(null);

  const [personal, setPersonal] = useState({});
  const [education, setEducation] = useState([]);
  const [summary, setSummary] = useState({
    quals: 0, skills: 0, achievements: 0, docs: 0,
  });

  useEffect(() => {
    Promise.all([
      api.get("/student/profile"),
      api.get("/student/education"),
      api.get("/student/qualifications"),
      api.get("/student/skills"),
      api.get("/student/achievements"),
      api.get("/student/documents"),
    ])
      .then(([p, ed, q, sk, ach, docs]) => {
        setPersonal(p.data.student || {});
        setEducation(ed.data.items || []);
        setSummary({
          quals: q.data.items?.length || 0,
          skills: sk.data.items?.length || 0,
          achievements: ach.data.items?.length || 0,
          docs: docs.data.items?.length || 0,
        });
      })
      .catch((e) => setToast({ type: "error", text: e.message }))
      .finally(() => setLoading(false));
  }, []);

  const savePersonal = async () => {
    setToast(null);
    setSaving(true);
    try {
      await api.put("/student/biodata", {
        dob: personal.dob || null,
        gender: personal.gender || null,
        county: personal.county || null,
        sub_county: personal.sub_county || null,
        address: personal.address || null,
      });
      setToast({ type: "success", text: "Personal information saved." });
      return true;
    } catch (e) {
      setToast({ type: "error", text: e.message });
      return false;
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
      setPersonal((p) => ({ ...p, photo_url: data.photo_url }));
      await refresh();
      setToast({ type: "success", text: "Photo uploaded." });
    } catch (err) {
      setToast({ type: "error", text: err.message });
    } finally {
      setUploadingPhoto(false);
      e.target.value = "";
    }
  };

  const next = async () => {
    if (step === 1) {
      const ok = await savePersonal();
      if (!ok) return;
    }
    setStep((s) => Math.min(STEPS.length, s + 1));
  };

  const prev = () => setStep((s) => Math.max(1, s - 1));

  if (loading)
    return (
      <div className="card p-12 text-center max-w-3xl mx-auto">
        <div className="h-8 w-8 rounded-full border-2 border-slate-200 border-t-brand-600 animate-spin mx-auto" />
        <div className="text-sm text-slate-500 mt-4">Loading wizard…</div>
      </div>
    );

  const pct = Math.round(((step - 1) / (STEPS.length - 1)) * 100);

  const stepComplete = {
    personal: !!(personal.dob && personal.gender && personal.county),
    education: education.length > 0,
    qualifications: summary.quals > 0,
    skills: summary.skills > 0 || summary.achievements > 0,
    documents: summary.docs > 0,
    review: false,
  };

  const initials = (user?.full_name || "S")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const photoSrc = personal.photo_url
    ? assetUrl(`uploads/${personal.photo_url}`)
    : null;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <StepHeader step={step} steps={STEPS} pct={pct} />

      {toast && (
        <div
          className={`rounded-xl text-sm px-4 py-3 ${
            toast.type === "success"
              ? "bg-green-50 text-green-800 border border-green-200"
              : "bg-red-50 text-red-700 border border-red-200"
          }`}
        >
          {toast.text}
        </div>
      )}

      {step === 1 && (
        <div className="card p-6">
          <div className="flex items-center gap-2 mb-5">
            <div className="h-2 w-2 rounded-full bg-blue-500" />
            <h2 className="font-semibold text-slate-900">Tell us about you</h2>
          </div>

          {/* Profile photo */}
          <div className="flex items-center gap-4 mb-6 pb-6 border-b border-slate-100">
            <div className="h-20 w-20 rounded-full overflow-hidden bg-brand-100 text-brand-700 grid place-items-center text-xl font-semibold ring-4 ring-brand-50 shrink-0">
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
            <div>
              <div className="text-sm font-medium text-slate-700">Profile photo</div>
              <p className="text-xs text-slate-500 mb-2">
                A clear recent photo helps sponsors recognize you.
              </p>
              <label className="btn-ghost cursor-pointer text-xs inline-flex">
                <Upload className="h-3.5 w-3.5" />
                {uploadingPhoto ? "Uploading…" : "Upload photo"}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={handlePhotoUpload}
                  disabled={uploadingPhoto}
                />
              </label>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label">
                <Calendar className="h-3 w-3 inline mr-1 -mt-0.5" />
                Date of birth
              </label>
              <input
                type="date"
                className="input"
                value={personal.dob || ""}
                onChange={(e) =>
                  setPersonal({ ...personal, dob: e.target.value })
                }
              />
            </div>
            <div>
              <label className="label">
                <User className="h-3 w-3 inline mr-1 -mt-0.5" />
                Gender
              </label>
              <select
                className="input"
                value={personal.gender || ""}
                onChange={(e) =>
                  setPersonal({ ...personal, gender: e.target.value })
                }
              >
                <option value="">—</option>
                <option>Female</option>
                <option>Male</option>
                <option>Other</option>
              </select>
            </div>
            <div>
              <label className="label">
                <MapPin className="h-3 w-3 inline mr-1 -mt-0.5" />
                County
              </label>
              <input
                className="input"
                value={personal.county || ""}
                onChange={(e) =>
                  setPersonal({ ...personal, county: e.target.value })
                }
              />
            </div>
            <div>
              <label className="label">
                <MapPin className="h-3 w-3 inline mr-1 -mt-0.5" />
                Sub-county
              </label>
              <input
                className="input"
                value={personal.sub_county || ""}
                onChange={(e) =>
                  setPersonal({ ...personal, sub_county: e.target.value })
                }
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Residential address</label>
              <input
                className="input"
                value={personal.address || ""}
                onChange={(e) =>
                  setPersonal({ ...personal, address: e.target.value })
                }
              />
            </div>
          </div>
        </div>
      )}

      {/* Steps 2–6 are unchanged — keep as-is from your existing file */}

      <div className="flex items-center justify-between pt-2">
        <button
          onClick={prev}
          disabled={step === 1}
          className="btn-ghost disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" /> Back
        </button>

        <div className="flex gap-2">
          {step === 1 && (
            <button onClick={savePersonal} className="btn-ghost" disabled={saving}>
              <Save className="h-4 w-4" /> {saving ? "Saving…" : "Save"}
            </button>
          )}

          {step < STEPS.length ? (
            <button onClick={next} className="btn-primary" disabled={saving}>
              Next <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              onClick={() => navigate("/student/dashboard")}
              className="btn-primary"
            >
              Go to dashboard <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}