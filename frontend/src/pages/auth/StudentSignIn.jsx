import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, ShieldCheck } from "lucide-react";
import { useAuth } from "../../App";

export default function StudentSignIn() {
  const { login } = useAuth();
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
      await login(form.email, form.password);
      navigate("/student/dashboard", { replace: true });
    } catch (err) {
      setError(err.message || "Sign-in failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* ── Left panel: hero photo + brand overlay ── */}
      <div className="relative hidden lg:flex flex-col justify-between p-12 text-white overflow-hidden">
        {/* Hero image */}
        <img
          src="/images/hero.png"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover"
        />
        {/* Brand gradient overlay for readability */}
        <div className="absolute inset-0 bg-gradient-to-br from-brand-900/90 via-brand-700/80 to-brand-900/90" />

        {/* Content above overlay */}
        <div className="relative flex items-center gap-3">
          <img
            src="/images/logo.png"
            alt="SBMS logo"
            className="h-11 w-11 rounded-xl bg-white/15 p-1 object-contain"
          />
          <div className="text-lg font-semibold tracking-tight">SBMS</div>
        </div>

        <div className="relative max-w-md">
          <h1 className="text-4xl font-bold leading-tight">
            Welcome to your Student Bursary Portal
          </h1>
          <p className="mt-4 text-brand-100">
            Manage your biodata, discover bursary opportunities, submit applications,
            and track your progress.
          </p>
          <ul className="mt-8 space-y-3 text-sm text-brand-100">
            <li className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4" /> Secure, verified accounts
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4" /> Private document storage
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4" /> Real-time application tracking
            </li>
          </ul>
        </div>

        <p className="relative text-xs text-brand-200">
          © {new Date().getFullYear()} SBMS
        </p>
      </div>

      {/* ── Right panel: form ── */}
      <div className="flex items-center justify-center p-6 sm:p-12 bg-white">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden mb-6 flex items-center gap-3">
            <img
              src="/images/logo.png"
              alt="SBMS logo"
              className="h-10 w-10 rounded-xl bg-brand-50 p-1 object-contain"
            />
            <div className="font-semibold text-brand-700">SBMS</div>
          </div>

          <h2 className="text-2xl font-bold text-slate-900">Sign in</h2>
          <p className="mt-1 text-sm text-slate-500">
            Enter your credentials to access your student dashboard.
          </p>

          <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
            <div>
              <label className="label" htmlFor="email">Email address</label>
              <input
                id="email" name="email" type="email"
                className="input" placeholder="you@example.com"
                value={form.email} onChange={onChange} required
              />
            </div>
            <div>
              <label className="label" htmlFor="password">Password</label>
              <div className="relative">
                <input
                  id="password" name="password"
                  type={showPw ? "text" : "password"}
                  className="input pr-11"
                  value={form.password} onChange={onChange} required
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

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-slate-600">
                <input type="checkbox" className="rounded border-slate-300" /> Remember me
              </label>
              <Link to="/forgot-password" className="text-brand-600 hover:underline">
                Forgot password?
              </Link>
            </div>

            {error && <div className="rounded-xl bg-red-50 text-red-700 text-sm px-3 py-2">{error}</div>}

            <button type="submit" className="btn-primary w-full" disabled={loading}>
              {loading ? "Signing in…" : "Sign In"}
            </button>
          </form>

          <p className="mt-6 text-sm text-slate-600">
            Don&apos;t have an account?{" "}
            <Link to="/register" className="font-semibold text-brand-600 hover:underline">
              Create New Account
            </Link>
          </p>
          <p className="mt-2 text-xs text-slate-400">
            Administrator?{" "}
            <Link to="/admin/signin" className="underline hover:text-slate-600">Admin portal</Link>
          </p>
        </div>
      </div>
    </div>
  );
}