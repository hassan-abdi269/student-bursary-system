import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, ShieldCheck, Lock } from "lucide-react";
import { useAuth, api } from "../../App";

export default function AdminSignIn() {
  const { refresh } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api.post("/admin/login", form);
      await refresh();
      navigate("/admin/dashboard", { replace: true });
    } catch (err) {
      setError(err.message || "Sign-in failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* ─── Left hero panel ─── */}
      <div
        className="relative hidden lg:flex flex-col justify-between p-12 text-white overflow-hidden"
        style={{
          backgroundImage:
            "linear-gradient(135deg, rgba(15,23,42,0.85), rgba(15,23,42,0.65), rgba(15,23,42,0.85)), url('/images/adminhero.png')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      >
        {/* Brand */}
        <div className="relative flex items-center gap-3">
          <img
            src="/images/logo.png"
            alt="SBMS"
            className="h-11 w-11 rounded-xl bg-white/10 p-1 object-contain"
          />
          <div className="text-lg font-semibold tracking-tight">SBMS · Admin</div>
        </div>

        {/* Content */}
        <div className="relative max-w-md">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs backdrop-blur-sm">
            <Lock className="h-3.5 w-3.5" /> Restricted access
          </div>
          <h1 className="mt-4 text-4xl font-bold leading-tight">
            Administrator Portal
          </h1>
          <p className="mt-4 text-slate-200">
            Manage students, bursary programmes, applications, decisions, and reports
            from a single secure control panel.
          </p>
          <ul className="mt-8 space-y-3 text-sm text-slate-200">
            <li className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4" /> Role-based access control
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4" /> Audited administrative actions
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4" /> Full student privacy safeguards
            </li>
          </ul>
        </div>

        {/* Footer */}
        <p className="relative text-xs text-slate-300">
          © {new Date().getFullYear()} SBMS
        </p>
      </div>

      {/* ─── Right form panel ─── */}
      <div className="flex items-center justify-center p-6 sm:p-12 bg-white">
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-6 flex items-center gap-3">
            <img
              src="/images/logo.png"
              alt="SBMS"
              className="h-10 w-10 rounded-xl bg-slate-100 p-1 object-contain"
            />
            <div className="font-semibold text-slate-800">SBMS · Admin</div>
          </div>

          <h2 className="text-2xl font-bold text-slate-900">Administrator sign in</h2>
          <p className="mt-1 text-sm text-slate-500">
            Authorized personnel only. All actions are logged.
          </p>

          <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
            <div>
              <label className="label" htmlFor="email">Email address</label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                className="input"
                placeholder="admin@example.com"
                value={form.email}
                onChange={onChange}
                required
              />
            </div>

            <div>
              <label className="label" htmlFor="password">Password</label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPw ? "text" : "password"}
                  autoComplete="current-password"
                  className="input pr-11"
                  value={form.password}
                  onChange={onChange}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPw((s) => !s)}
                  className="absolute inset-y-0 right-0 px-3 text-slate-400 hover:text-slate-600"
                  aria-label={showPw ? "Hide password" : "Show password"}
                >
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-xl bg-red-50 text-red-700 text-sm px-3 py-2">
                {error}
              </div>
            )}

            <button type="submit" className="btn-primary w-full" disabled={loading}>
              {loading ? "Signing in…" : "Sign In as Administrator"}
            </button>
          </form>

          <p className="mt-6 text-sm text-slate-600">
            Student?{" "}
            <Link to="/" className="font-semibold text-brand-600 hover:underline">
              Student sign-in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}