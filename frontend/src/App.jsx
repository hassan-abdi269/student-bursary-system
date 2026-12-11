import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import axios from "axios";

import { ToastProvider } from "./components/ui/Toast";
import ProtectedRoute from "./components/layout/ProtectedRoute";

// ─────────── Axios instance ───────────
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api",
  withCredentials: true,
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const message = err.response?.data?.error || err.message || "Request failed.";
    return Promise.reject(Object.assign(err, { message }));
  }
);

// ─────────── Asset URL helper ───────────
// Resolves backend-relative paths (e.g. "profiles/xyz.jpg") to absolute
// URLs that work in dev (via Vite proxy) and prod (Render, different origin).
const API_ORIGIN = (import.meta.env.VITE_API_BASE_URL || "/api").replace(/\/api\/?$/, "");

export function assetUrl(path) {
  if (!path) return null;
  if (/^(https?:|blob:|data:)/i.test(path)) return path;
  const clean = path.replace(/^\/+/, "");
  return API_ORIGIN ? `${API_ORIGIN}/${clean}` : `/${clean}`;
}

// ─────────── Auth context ───────────
const AuthContext = createContext(null);

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const { data } = await api.get("/auth/me");
      setUser(data.user);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const login = async (email, password) => {
    const { data } = await api.post("/auth/login", { email, password });
    setUser(data.user);
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await api.post("/auth/register", payload);
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    try { await api.post("/auth/logout"); } catch { /* ignore */ }
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}

// ─────────── Public pages ───────────
import StudentSignIn from "./pages/auth/StudentSignIn";
import StudentRegister from "./pages/auth/StudentRegister";
import AdminSignIn from "./pages/auth/AdminSignIn";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";

// ─────────── Student portal ───────────
import StudentLayout from "./layouts/StudentLayout";
import Dashboard from "./pages/student/Dashboard";
import Biodata from "./pages/student/Biodata";
import Education from "./pages/student/Education";
// import Family from "./pages/student/Family";
import Qualifications from "./pages/student/Qualifications";
import Skills from "./pages/student/Skills";
import Documents from "./pages/student/Documents";
import ProfileWizard from "./pages/student/ProfileWizard";
import Bursaries from "./pages/student/Bursaries";
import BursaryDetail from "./pages/student/BursaryDetail";
import MyApplications from "./pages/student/MyApplications";
import ApplicationDetail from "./pages/student/ApplicationDetail";
import Notifications from "./pages/student/Notifications";
import Settings from "./pages/student/Settings";

// ─────────── Admin portal ───────────
import AdminLayout from "./layouts/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import Students from "./pages/admin/Students";
import StudentDetail from "./pages/admin/StudentDetail";
import BursariesAdmin from "./pages/admin/Bursaries";
import BursaryEditor from "./pages/admin/BursaryEditor";
import ApplicationsAdmin from "./pages/admin/Applications";
import ApplicationReview from "./pages/admin/ApplicationReview";
import Announcements from "./pages/admin/Announcements";
import Reports from "./pages/admin/Reports";
import AdminSettings from "./pages/admin/Settings";

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* ─── Public ─── */}
            <Route path="/" element={<StudentSignIn />} />
            <Route path="/register" element={<StudentRegister />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/admin/signin" element={<AdminSignIn />} />

            {/* ─── Student portal ─── */}
            <Route
              path="/student"
              element={<ProtectedRoute role="student"><StudentLayout /></ProtectedRoute>}
            >
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="biodata" element={<Biodata />} />
              <Route path="education" element={<Education />} />
              {/* <Route path="family" element={<Family />} /> */}
              <Route path="qualifications" element={<Qualifications />} />
              <Route path="skills" element={<Skills />} />
              <Route path="documents" element={<Documents />} />
              <Route path="profile-wizard" element={<ProfileWizard />} />
              <Route path="bursaries" element={<Bursaries />} />
              <Route path="bursaries/:id" element={<BursaryDetail />} />
              <Route path="applications" element={<MyApplications />} />
              <Route path="applications/:id" element={<ApplicationDetail />} />
              <Route path="history" element={<MyApplications />} />
              <Route path="notifications" element={<Notifications />} />
              <Route path="settings" element={<Settings />} />
            </Route>

            {/* ─── Admin portal ─── */}
            <Route
              path="/admin"
              element={<ProtectedRoute role="admin"><AdminLayout /></ProtectedRoute>}
            >
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="students" element={<Students />} />
              <Route path="students/:id" element={<StudentDetail />} />
              <Route path="bursaries" element={<BursariesAdmin />} />
              <Route path="bursaries/new" element={<BursaryEditor />} />
              <Route path="bursaries/:id" element={<BursaryEditor />} />
              <Route path="applications" element={<ApplicationsAdmin />} />
              <Route path="applications/:id" element={<ApplicationReview />} />
              <Route path="announcements" element={<Announcements />} />
              <Route path="reports" element={<Reports />} />
              <Route path="settings" element={<AdminSettings />} />
            </Route>

            {/* ─── Catch-all ─── */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}