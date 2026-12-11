import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { useAuth } from "../../App";

const LEVELS = ["High School", "College", "TVET", "University"];

export default function StudentRegister() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    full_name: "", email: "", phone: "", password: "", confirm_password: "",
    education_level: "University",
  });
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await register(form);
      navigate("/student/dashboard", { replace: true });
    } catch (err) {
      setError(err.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* ── Left panel: hero + logo ── */}
      <div className="relative hidden lg:flex flex-col justify-between p-12 text-white overflow-hidden">
        <img
          src="/images/hero.png"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-brand-900/90 via-brand-700/80 to-brand-900/90" />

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
            Create your student account
          </h1>
          <p className="mt-4 text-brand-100">
            Register once to access bursary opportunities, track applications, and
            manage your student profile securely.
          </p>
        </div>

        <p className="relative text-xs text-brand-200">
          © {new Date().getFullYear()} SBMS
        </p>
      </div>

      {/* ── Right panel: form ── */}
      <div className="flex items-center justify-center p-6 sm:p-12 bg-white">
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-6 flex items-center gap-3">
            <img
              src="/images/logo.png"
              alt="SBMS logo"
              className="h-10 w-10 rounded-xl bg-brand-50 p-1 object-contain"
            />
            <div className="font-semibold text-brand-700">SBMS</div>
          </div>

          <h2 className="text-2xl font-bold text-slate-900">Create New Account</h2>
          <p className="mt-1 text-sm text-slate-500">
            Stage 1 of 2. You&apos;ll complete your profile right after.
          </p>

          <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
            <div>
              <label className="label" htmlFor="full_name">Full name</label>
              <input
                id="full_name" name="full_name" className="input"
                value={form.full_name} onChange={onChange} required
              />
            </div>
            <div>
              <label className="label" htmlFor="email">Email address</label>
              <input
                id="email" name="email" type="email" className="input"
                value={form.email} onChange={onChange} required
              />
            </div>
            <div>
              <label className="label" htmlFor="phone">Phone number</label>
              <input
                id="phone" name="phone" className="input"
                placeholder="07XXXXXXXX"
                value={form.phone} onChange={onChange} required
              />
            </div>
            <div>
              <label className="label" htmlFor="education_level">Education level</label>
              <select
                id="education_level" name="education_level" className="input"
                value={form.education_level} onChange={onChange}
              >
                {LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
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
              <p className="mt-1 text-xs text-slate-500">
                At least 8 characters, uppercase, lowercase and a number.
              </p>
            </div>
            <div>
              <label className="label" htmlFor="confirm_password">Confirm password</label>
              <input
                id="confirm_password" name="confirm_password" type="password"
                className="input"
                value={form.confirm_password} onChange={onChange} required
              />
            </div>

            {error && (
              <div className="rounded-xl bg-red-50 text-red-700 text-sm px-3 py-2">
                {error}
              </div>
            )}

            <button type="submit" className="btn-primary w-full" disabled={loading}>
              {loading ? "Creating account…" : "Create Account"}
            </button>
          </form>

          <p className="mt-6 text-sm text-slate-600">
            Already registered?{" "}
            <Link to="/" className="font-semibold text-brand-600 hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}