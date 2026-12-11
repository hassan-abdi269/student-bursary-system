import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import {
  LayoutDashboard, Users, Wallet, ClipboardList, Megaphone, BarChart3,
  Settings as SettingsIcon, LogOut, ShieldCheck,
} from "lucide-react";
import { useAuth, api } from "../App";
import Sidebar from "../components/layout/Sidebar";
import Topbar from "../components/layout/Topbar";

const NAV = [
  { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/students", label: "Students", icon: Users },
  { to: "/admin/bursaries", label: "Bursaries", icon: Wallet },
  { to: "/admin/applications", label: "Applications", icon: ClipboardList },
  { to: "/admin/announcements", label: "Announcements", icon: Megaphone },
  { to: "/admin/reports", label: "Reports", icon: BarChart3 },
  { to: "/admin/settings", label: "Settings", icon: SettingsIcon },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  const doLogout = async () => {
    try {
      await api.post("/admin/logout");
    } catch {
      /* ignore */
    }
    await logout();
    navigate("/admin/signin", { replace: true });
  };

  const current =
    NAV.find((n) => location.pathname.startsWith(n.to))?.label || "Admin";

  const footerItems = [
    {
      label: "Logout",
      icon: LogOut,
      onClick: doLogout,
      danger: true,
    },
  ];

  return (
    <div className="h-screen overflow-hidden flex bg-slate-100">
      <Sidebar
        items={NAV}
        footer={footerItems}
        theme="dark"
        brandColor="emerald"
        roleLabel="Administrator"
        brand={{
          logo: "/images/logo.png",
          name: "SBMS · Admin",
          to: "/admin/dashboard",
        }}
        open={open}
        onClose={() => setOpen(false)}
        persistKey="sbms.sidebar.admin.collapsed"
      />

      <div className="flex-1 flex flex-col min-w-0 h-full">
        <Topbar
          theme="dark"
          brandColor="emerald"
          roleDot="emerald"
          title={current}
          breadcrumbs={["Admin", current]}
          searchPlaceholder="Search students, bursaries, applications…"
          onSearch={(q) =>
            q && navigate(`/admin/students?q=${encodeURIComponent(q)}`)
          }
          onOpenSidebar={() => setOpen(true)}
          badge={
            <div className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 text-emerald-300 px-2.5 py-1 text-xs font-medium">
              <ShieldCheck className="h-3.5 w-3.5" /> Administrator
            </div>
          }
          user={user}
          menuItems={[
            { to: "/admin/settings", label: "Admin settings", icon: SettingsIcon },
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