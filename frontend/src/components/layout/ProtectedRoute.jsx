import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../App";
import { FullPageSpinner } from "../ui/Spinner";

export default function ProtectedRoute({ children, role }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <FullPageSpinner label="Loading…" />;

  if (!user) {
    const target = role === "admin" ? "/admin/signin" : "/";
    return <Navigate to={target} replace state={{ from: location.pathname }} />;
  }

  if (role && user.role !== role) {
    const fallback = role === "admin" ? "/student/dashboard" : "/admin/dashboard";
    return <Navigate to={fallback} replace />;
  }

  return children;
}