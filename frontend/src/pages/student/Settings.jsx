import { useState, useRef } from "react";
import { useAuth, api, assetUrl } from "../../App";
import {
  Save, ShieldCheck, Lock, Eye, EyeOff,
  CheckCircle2, AlertCircle, Shield, Mail,
  GraduationCap, Hash, Camera, Loader2,
} from "lucide-react";

export default function Settings() {
  const { user, refresh } = useAuth();
  const [form, setForm] = useState({
    current_password: "",
    new_password: "",
    confirm_password: "",
  });
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [showPass, setShowPass] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const fileRef = useRef(null);

  const onChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    setToast(null);
    try {
      const fd = new FormData();
      fd.append("photo", file);
      await api.post("/student/profile/photo", fd);
      await refresh();
      setToast({ type: "success", text: "Profile photo updated." });
    } catch (err) {
      setToast({
        type: "error",
        text: err?.response?.data?.error || err.message,
      });
    } finally {
      setUploadingPhoto(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setToast(null);
    if (form.new_password !== form.confirm_password) {
      setToast({ type: "error", text: "New passwords do not match." });
      return;
    }
    if (form.new_password.length < 8) {
      setToast({
        type: "error",
        text: "Password must be at least 8 characters.",
      });
      return;
    }
    setSaving(true);
    try {
      await api.post("/auth/change-password", form);
      setForm({ current_password: "", new_password: "", confirm_password: "" });
      setToast({ type: "success", text: "Password updated successfully." });
    } catch (err) {
      setToast({
        type: "error",
        text: err?.response?.data?.error || err.message,
      });
    } finally {
      setSaving(false);
    }
  };

  const initials = (user?.full_name || "S")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  // ⬇️ resolved via assetUrl — no more hardcoded localhost
  const photoSrc = user?.photo_url
    ? assetUrl(`uploads/${user.photo_url}`)
    : null;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">Account Settings</h2>
        <p className="text-sm text-slate-500">
          Manage your personal profile and security preferences.
        </p>
      </div>

      {toast && (
        <div
          className={`rounded-xl text-sm px-4 py-3 flex items-center gap-2 border ${
            toast.type === "success"
              ? "bg-green-50 text-green-800 border-green-200"
              : "bg-red-50 text-red-700 border-red-200"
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

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
        <div className="md:col-span-1 space-y-6">
          <div className="card p-6 text-center">
            <div className="relative h-24 w-24 mx-auto mb-4 group">
              <div className="h-full w-full rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-white grid place-items-center text-3xl font-bold shadow-md ring-4 ring-brand-50 overflow-hidden">
                {photoSrc ? (
                  <img
                    src={photoSrc}
                    alt={user?.full_name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  initials
                )}
              </div>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploadingPhoto}
                className="absolute inset-0 bg-black/50 rounded-full flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer disabled:cursor-not-allowed"
                title="Change profile photo"
              >
                {uploadingPhoto ? (
                  <Loader2 className="h-6 w-6 text-white animate-spin" />
                ) : (
                  <>
                    <Camera className="h-6 w-6 text-white" />
                    <span className="text-[9px] text-white font-medium mt-1">
                      Upload
                    </span>
                  </>
                )}
              </button>
              <input
                type="file"
                ref={fileRef}
                accept="image/png, image/jpeg, image/webp"
                className="hidden"
                onChange={handlePhotoUpload}
              />
            </div>

            <h3 className="font-semibold text-slate-900 text-lg">
              {user?.full_name}
            </h3>
            <p className="text-sm text-slate-500 mb-4 flex items-center justify-center gap-1.5">
              <Mail className="h-3.5 w-3.5" /> {user?.email}
            </p>

            <div className="flex flex-col gap-2 pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <Hash className="h-3.5 w-3.5" /> Ref
                </span>
                <span className="font-mono font-medium text-slate-900">
                  {user?.student_ref}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <GraduationCap className="h-3.5 w-3.5" /> Level
                </span>
                <span className="font-medium text-slate-900">
                  {user?.education_level}
                </span>
              </div>
            </div>
          </div>

          <div className="card p-5 bg-slate-50 border-slate-200">
            <h4 className="text-sm font-semibold text-slate-900 mb-2 flex items-center gap-2">
              <Shield className="h-4 w-4 text-brand-600" /> Privacy & Security
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Your personal data, documents, and applications are private. Your
              session is stored in a secure HTTP-only cookie, never in local
              storage.
            </p>
          </div>
        </div>

        <div className="md:col-span-2 space-y-6">
          <div className="card overflow-hidden">
            <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-100 bg-slate-50/50">
              <div className="h-10 w-10 rounded-xl bg-brand-50 text-brand-600 grid place-items-center">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">Change Password</h3>
                <p className="text-xs text-slate-500">
                  Ensure your account is using a strong, unique password.
                </p>
              </div>
            </div>

            <form onSubmit={onSubmit} className="p-6 space-y-5">
              <div>
                <label className="label">Current Password</label>
                <div className="relative">
                  <Lock className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    name="current_password"
                    type={showPass ? "text" : "password"}
                    className="input pl-9"
                    value={form.current_password}
                    onChange={onChange}
                    required
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-5 pt-2">
                <div>
                  <label className="label">New Password</label>
                  <div className="relative">
                    <Lock className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      name="new_password"
                      type={showPass ? "text" : "password"}
                      className="input pl-9 pr-9"
                      value={form.new_password}
                      onChange={onChange}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass(!showPass)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition"
                    >
                      {showPass ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="label">Confirm New Password</label>
                  <div className="relative">
                    <Lock className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      name="confirm_password"
                      type={showPass ? "text" : "password"}
                      className="input pl-9"
                      value={form.confirm_password}
                      onChange={onChange}
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-blue-50/50 p-4 border border-blue-100 flex items-start gap-3">
                <AlertCircle className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
                <div className="text-xs text-blue-800">
                  <span className="font-semibold block mb-1">
                    Password requirements:
                  </span>
                  <ul className="list-disc pl-4 space-y-0.5 opacity-90">
                    <li>At least 8 characters long</li>
                    <li>Contains uppercase and lowercase letters</li>
                    <li>Contains at least one number</li>
                  </ul>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end">
                <button
                  type="submit"
                  className="btn-primary px-6"
                  disabled={saving}
                >
                  <Save className="h-4 w-4" />
                  {saving ? "Saving…" : "Update Password"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}