import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  LayoutDashboard, User, GraduationCap, Users, Award, Sparkles, FileText,
  Wallet, ClipboardList, History, Bell, Settings, LogOut,
} from "lucide-react";
import { useAuth, api } from "../App";
import Sidebar from "../components/layout/Sidebar";
import Topbar from "../components/layout/Topbar";

const NAV = [
  { type: "section", label: "Overview" },
  { to: "/student/dashboard", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/student/biodata", label: "My Profile", icon: User },
  { to: "/student/education", label: "Education", icon: GraduationCap },
  { to: "/student/qualifications", label: "Qualifications", icon: Award },
  { to: "/student/skills", label: "Skills", icon: Sparkles },

  { type: "section", label: "Documents" },
  { to: "/student/documents", label: "My Documents", icon: FileText },

  { type: "section", label: "Bursaries" },
  { to: "/student/bursaries", label: "Opportunities", icon: Wallet },
  { to: "/student/applications", label: "My Applications", icon: ClipboardList },
  { to: "/student/history", label: "History", icon: History },

  { type: "section", label: "Account" },
  { to: "/student/notifications", label: "Notifications", icon: Bell },
  { to: "/student/settings", label: "Settings", icon: Settings },
];

const NAV_ITEMS = NAV.filter((n) => n.to);

export default function StudentLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);

  const isStudent = user?.role === "student";

  /* Fetch unread on navigation */
  useEffect(() => {
    if (!isStudent) return;
    let mounted = true;
    (async () => {
      try {
        const { data } = await api.get("/student/notifications");
        if (mounted) setUnread(data.unread || 0);
      } catch { /* ignore */ }
    })();
    return () => { mounted = false; };
  }, [location.pathname, isStudent]);

  /* Poll every 60s */
  useEffect(() => {
    if (!isStudent) return;
    let mounted = true;
    const tick = async () => {
      try {
        const { data } = await api.get("/student/notifications");
        if (mounted) setUnread(data.unread || 0);
      } catch { /* ignore */ }
    };
    tick();
    const t = setInterval(tick, 60_000);
    return () => { mounted = false; clearInterval(t); };
  }, [isStudent]);

  const doLogout = async () => {
    await logout();
    navigate("/", { replace: true });
  };

  const navItems = NAV.map((item) =>
    item.to === "/student/notifications" ? { ...item, badge: unread } : item
  );

  const current =
    NAV_ITEMS.find((n) => location.pathname.startsWith(n.to))?.label ||
    "Dashboard";

  const footerItems = [
    { label: "Logout", icon: LogOut, onClick: doLogout, danger: true },
  ];

  const notifications = (
    <a
      href="/student/notifications"
      onClick={(e) => {
        e.preventDefault();
        navigate("/student/notifications");
      }}
      className="relative p-2 rounded-lg text-slate-500 hover:bg-slate-100 transition"
      aria-label="Notifications"
    >
      <Bell className="h-5 w-5" />
      {unread > 0 && (
        <span className="absolute top-0.5 right-0.5 min-w-[16px] h-4 rounded-full bg-red-500 text-white text-[10px] font-semibold grid place-items-center px-1">
          {unread > 9 ? "9+" : unread}
        </span>
      )}
    </a>
  );

  return (
    <div className="h-screen overflow-hidden flex bg-slate-50">
      <Sidebar
        items={navItems}
        footer={footerItems}
        theme="light"
        brandColor="brand"
        roleLabel="Student Portal"
        brand={{
          logo: "/images/logo.png",
          name: "SBMS",
          to: "/student/dashboard",
        }}
        open={open}
        onClose={() => setOpen(false)}
        persistKey="sbms.sidebar.student.collapsed"
      />

      <div className="flex-1 flex flex-col min-w-0 h-full">
        <Topbar
          theme="light"
          brandColor="brand"
          roleDot="brand"
          title={current}
          breadcrumbs={["Student", current]}
          searchPlaceholder="Search bursaries, applications…"
          onSearch={(q) =>
            q && navigate(`/student/bursaries?q=${encodeURIComponent(q)}`)
          }
          onOpenSidebar={() => setOpen(true)}
          notifications={notifications}
          user={user}
          menuItems={[
            { to: "/student/settings", label: "Account settings", icon: Settings },
            { label: "Logout", onClick: doLogout, danger: true },
          ]}
        />

        <main className="flex-1 min-h-0 overflow-y-auto">
          <div className="p-4 sm:p-6 max-w-[1600px] mx-auto w-full">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}