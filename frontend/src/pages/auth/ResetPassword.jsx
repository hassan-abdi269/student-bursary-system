import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Eye, EyeOff, KeyRound } from "lucide-react";
import { api } from "../../App";

export default function ResetPassword() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const token = params.get("token") || "";

  const [form, setForm] = useState({ password: "", confirm_password: "" });
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const onChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirm_password) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      await api.post("/auth/reset-password", { token, ...form });
      setDone(true);
      setTimeout(() => navigate("/", { replace: true }), 1800);
    } catch (err) {
      setError(err.message || "Could not reset password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
      <div className="w-full max-w-md">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 mb-6"
        >
          <KeyRound className="h-4 w-4" /> Back to sign in
        </Link>

        <div className="card p-8">
          <h1 className="text-2xl font-bold text-slate-900">Reset your password</h1>
          <p className="mt-1 text-sm text-slate-500">
            Choose a new password for your account.
          </p>

          {!token && (
            <div className="mt-4 rounded-xl bg-amber-50 text-amber-800 text-sm px-3 py-2">
              Missing reset token. Open the link from your email.
            </div>
          )}

          {done ? (
            <div className="mt-6 rounded-xl bg-green-50 text-green-800 text-sm px-4 py-3">
              Password updated. Redirecting to sign-in…
            </div>
          ) : (
            <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
              <div>
                <label className="label" htmlFor="password">New password</label>
                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPw ? "text" : "password"}
                    className="input pr-11"
                    autoComplete="new-password"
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
                <p className="mt-1 text-xs text-slate-500">
                  At least 8 characters, uppercase, lowercase and a number.
                </p>
              </div>

              <div>
                <label className="label" htmlFor="confirm_password">Confirm new password</label>
                <input
                  id="confirm_password"
                  name="confirm_password"
                  type="password"
                  className="input"
                  autoComplete="new-password"
                  value={form.confirm_password}
                  onChange={onChange}
                  required
                />
              </div>

              {error && (
                <div className="rounded-xl bg-red-50 text-red-700 text-sm px-3 py-2">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="btn-primary w-full"
                disabled={loading || !token}
              >
                {loading ? "Updating…" : "Update password"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}