import { useEffect, useRef, useState } from "react";
import { NavLink } from "react-router-dom";
import { Menu, ChevronDown, Search, LogOut } from "lucide-react";
import { assetUrl } from "../../App";

/**
 * Generic topbar.
 *
 * Props:
 *  - title: string
 *  - onOpenSidebar: () => void
 *  - badge: node (role pill)
 *  - user: { full_name, email, photo_url }
 *  - menuItems: [{ to?, label, onClick?, danger?, icon? }]
 *  - notifications: node (bell)
 *  - theme: "light" | "dark"
 *  - brandColor: "brand" | "emerald"
 *  - onSearch?: (q: string) => void
 *  - breadcrumbs?: string[]
 *  - searchPlaceholder?: string
 *  - roleDot?: "emerald" | "brand"
 */
export default function Topbar({
  title,
  onOpenSidebar,
  badge,
  user,
  menuItems = [],
  notifications,
  theme = "light",
  brandColor = "brand",
  onSearch,
  breadcrumbs,
  searchPlaceholder = "Search…",
  roleDot,
}) {
  const isDark = theme === "dark";
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const menuRef = useRef(null);
  const buttonRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const initials = (user?.full_name || "U")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  // Resolved photo URL (null → initials)
  const avatarSrc = user?.photo_url
    ? assetUrl(`uploads/${user.photo_url}`)
    : null;

  // ---- theme tokens ----
  const bar = isDark
    ? "bg-slate-900 border-slate-800 text-slate-200"
    : "bg-white border-slate-200 text-slate-900";
  const titleClass = isDark ? "text-white" : "text-slate-900";
  const muted = isDark ? "text-slate-400" : "text-slate-500";
  const avatarBg =
    brandColor === "emerald"
      ? "bg-emerald-100 text-emerald-700"
      : "bg-brand-100 text-brand-700";
  const hoverBtn = isDark ? "hover:bg-white/10" : "hover:bg-slate-50";
  const roleTint =
    brandColor === "emerald"
      ? "border-emerald-500/40"
      : "border-brand-500/30";

  const submitSearch = (e) => {
    e.preventDefault();
    onSearch?.(query.trim());
  };

  return (
    <header
      className={[
        "h-16 border-b flex items-center px-3 sm:px-6 gap-2 sm:gap-3 shrink-0",
        bar,
        roleTint,
      ].join(" ")}
    >
      <button
        onClick={onOpenSidebar}
        className={[
          "lg:hidden p-2 -ml-2 rounded-lg transition",
          isDark
            ? "text-slate-300 hover:bg-white/10"
            : "text-slate-600 hover:bg-slate-100",
        ].join(" ")}
        aria-label="Open sidebar"
      >
        <Menu className="h-5 w-5" />
      </button>

      <div className="min-w-0 flex flex-col justify-center">
        {breadcrumbs?.length ? (
          <nav
            aria-label="Breadcrumb"
            className="hidden sm:flex items-center gap-1.5 text-xs"
          >
            {breadcrumbs.map((crumb, i) => (
              <span key={i} className="flex items-center gap-1.5">
                <span
                  className={
                    i === breadcrumbs.length - 1 ? titleClass : muted
                  }
                >
                  {crumb}
                </span>
                {i < breadcrumbs.length - 1 && (
                  <span className={muted}>/</span>
                )}
              </span>
            ))}
          </nav>
        ) : null}
        <h1
          className={[
            "text-base sm:text-lg font-semibold truncate",
            titleClass,
          ].join(" ")}
        >
          {title}
        </h1>
      </div>

      {onSearch && (
        <form
          onSubmit={submitSearch}
          className="hidden md:flex ml-4 flex-1 max-w-md"
        >
          <label className="relative w-full">
            <Search
              className={[
                "absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4",
                muted,
              ].join(" ")}
            />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchPlaceholder}
              className={[
                "w-full h-9 pl-9 pr-3 rounded-xl text-sm outline-none transition",
                isDark
                  ? "bg-white/5 text-white placeholder:text-slate-500 focus:bg-white/10"
                  : "bg-slate-100 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-brand-200",
              ].join(" ")}
            />
          </label>
        </form>
      )}

      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        {badge}
        {notifications}

        {user && (
          <div className="relative" ref={menuRef}>
            <button
              ref={buttonRef}
              onClick={() => setMenuOpen((v) => !v)}
              className={[
                "flex items-center gap-2 rounded-xl px-2 py-1.5 transition",
                hoverBtn,
              ].join(" ")}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
            >
              <div className="relative">
                <div
                  className={`h-8 w-8 rounded-full overflow-hidden grid place-items-center text-xs font-semibold ${avatarBg}`}
                >
                  {avatarSrc ? (
                    <img
                      src={avatarSrc}
                      alt={user.full_name}
                      className="h-full w-full object-cover"
                      onError={(e) => {
                        e.currentTarget.replaceWith(
                          document.createTextNode(initials)
                        );
                      }}
                    />
                  ) : (
                    initials
                  )}
                </div>
                {roleDot && (
                  <span
                    className={[
                      "absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full ring-2",
                      isDark ? "ring-slate-900" : "ring-white",
                      roleDot === "emerald"
                        ? "bg-emerald-500"
                        : "bg-brand-500",
                    ].join(" ")}
                  />
                )}
              </div>
              <span
                className={[
                  "hidden sm:block text-sm font-medium max-w-[140px] truncate",
                  titleClass,
                ].join(" ")}
              >
                {user.full_name}
              </span>
              <ChevronDown
                className={[
                  "h-4 w-4 transition-transform",
                  muted,
                  menuOpen ? "rotate-180" : "",
                ].join(" ")}
              />
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-56 max-w-[calc(100vw-1.5rem)] bg-white rounded-xl shadow-xl border border-slate-100 py-1 z-50"
              >
                <div className="px-3 py-2 border-b border-slate-100">
                  <div className="text-sm font-medium text-slate-900 truncate">
                    {user.full_name}
                  </div>
                  {user.email && (
                    <div className="text-xs text-slate-500 truncate">
                      {user.email}
                    </div>
                  )}
                </div>

                {menuItems.map((item, idx) =>
                  item.to ? (
                    <NavLink
                      key={idx}
                      to={item.to}
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                    >
                      {item.icon && (
                        <item.icon className="h-4 w-4 text-slate-400" />
                      )}
                      {item.label}
                    </NavLink>
                  ) : (
                    <button
                      key={idx}
                      role="menuitem"
                      onClick={() => {
                        setMenuOpen(false);
                        item.onClick?.();
                      }}
                      className={[
                        "w-full flex items-center gap-2 text-left px-3 py-2 text-sm",
                        item.danger
                          ? "text-red-600 hover:bg-red-50"
                          : "text-slate-700 hover:bg-slate-50",
                      ].join(" ")}
                    >
                      {item.icon ? (
                        <item.icon className="h-4 w-4" />
                      ) : item.danger ? (
                        <LogOut className="h-4 w-4" />
                      ) : null}
                      {item.label}
                    </button>
                  )
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}