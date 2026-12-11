import { NavLink } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  X,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
  GraduationCap,
} from "lucide-react";

/**
 * Generic sidebar — collapsible on desktop, drawer on mobile.
 *
 * items: array of either
 *   { type: "section", label: "OVERVIEW" }              ← section header
 *   { to, label, icon, badge?, end? }                    ← nav item
 *   { type: "divider" }                                  ← visual separator
 */
export default function Sidebar({
  items = [],
  footer,
  brand = { logo: "/images/logo.png", name: "SBMS", to: "/" },
  theme = "light",
  brandColor = "brand",
  roleLabel,
  open,
  onClose,
  headerSlot,
  onNavigate,
  collapsible = true,
  persistKey = "sbms.sidebar.collapsed",
}) {
  const isDark = theme === "dark";

  const [collapsed, setCollapsed] = useState(() => {
    if (typeof window === "undefined") return false;
    return localStorage.getItem(persistKey) === "1";
  });

  useEffect(() => {
    localStorage.setItem(persistKey, collapsed ? "1" : "0");
  }, [collapsed, persistKey]);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1279px)");
    if (mq.matches) setCollapsed(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose?.();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  // ---------- theme tokens ----------
  const asideBg = isDark
    ? "bg-slate-900 text-slate-200"
    : "bg-white border-r border-slate-100";
  const brandBorder = isDark ? "border-white/10" : "border-slate-100";
  const nameClass = isDark ? "text-white" : "text-slate-900";
  const closeClass = isDark
    ? "text-slate-400 hover:text-white"
    : "text-slate-500 hover:text-slate-800";
  const idleClass = isDark
    ? "text-slate-300 hover:bg-white/5"
    : "text-slate-600 hover:bg-slate-50";
  const sectionClass = isDark ? "text-slate-500" : "text-slate-400";

  const accent =
    brandColor === "emerald"
      ? {
          chip: isDark ? "bg-emerald-500/15" : "bg-emerald-50",
          chipTx: isDark ? "text-emerald-300" : "text-emerald-700",
          active: isDark
            ? "bg-emerald-500/15 text-emerald-200"
            : "bg-emerald-50 text-emerald-700",
          bar: "bg-emerald-400",
          badge: "bg-emerald-500 text-white",
          strip: "bg-gradient-to-r from-emerald-500 to-emerald-300",
          RoleIcon: ShieldCheck,
        }
      : {
          chip: isDark ? "bg-white/10" : "bg-brand-50",
          chipTx: isDark ? "text-white" : "text-brand-700",
          active: isDark
            ? "bg-white/10 text-white"
            : "bg-brand-50 text-brand-700",
          bar: isDark ? "bg-emerald-400" : "bg-brand-500",
          badge: "bg-brand-500 text-white",
          strip: "bg-gradient-to-r from-brand-500 to-brand-300",
          RoleIcon: GraduationCap,
        };

  const showLabels = !collapsed || open;
  const RoleIcon = accent.RoleIcon;

  const withTooltip = (node, label) => {
    if (showLabels) return node;
    return (
      <div className="relative group/tip">
        {node}
        <span
          role="tooltip"
          className={[
            "pointer-events-none absolute left-full top-1/2 -translate-y-1/2 ml-2 z-50",
            "whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-medium shadow-lg",
            "opacity-0 -translate-x-1 group-hover/tip:opacity-100 group-hover/tip:translate-x-0 transition",
            isDark ? "bg-slate-800 text-white" : "bg-slate-900 text-white",
          ].join(" ")}
        >
          {label}
        </span>
      </div>
    );
  };

  const Item = ({ to, label, icon: Icon, badge, end }) => {
    const link = (
      <NavLink
        to={to}
        end={end}
        onClick={() => {
          onClose?.();
          onNavigate?.();
        }}
        aria-label={!showLabels ? label : undefined}
        className={({ isActive }) =>
          [
            "group relative flex items-center gap-3 rounded-xl text-sm font-medium transition",
            showLabels ? "px-3 py-2.5 justify-start" : "justify-center px-0 py-2.5",
            isActive ? accent.active : idleClass,
          ].join(" ")
        }
      >
        {({ isActive }) => (
          <>
            {isActive && (
              <span
                className={[
                  "absolute top-1/2 -translate-y-1/2 h-6 w-1 rounded-r",
                  accent.bar,
                  showLabels ? "left-0" : "-left-3",
                ].join(" ")}
              />
            )}
            {Icon && <Icon className="h-[18px] w-[18px] shrink-0" />}
            {showLabels && <span className="flex-1 truncate">{label}</span>}
            {showLabels && badge != null && badge !== 0 && badge !== "" && (
              <span
                className={[
                  "inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[10px] font-semibold",
                  accent.badge,
                ].join(" ")}
              >
                {typeof badge === "number" && badge > 9 ? "9+" : badge}
              </span>
            )}
            {!showLabels && badge != null && badge !== 0 && badge !== "" && (
              <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-red-500" />
            )}
          </>
        )}
      </NavLink>
    );
    return withTooltip(link, label);
  };

  const FooterItem = ({ to, label, icon: Icon, onClick, danger }) => {
    const content = (
      <>
        {Icon && <Icon className="h-[18px] w-[18px] shrink-0" />}
        {showLabels && <span className="flex-1 truncate">{label}</span>}
      </>
    );

    const baseCls = [
      "group relative flex items-center gap-3 rounded-xl text-sm font-medium transition w-full",
      showLabels ? "px-3 py-2.5 justify-start" : "justify-center px-0 py-2.5",
    ].join(" ");

    const colorCls = danger
      ? isDark
        ? "text-red-300 hover:bg-red-500/10"
        : "text-red-600 hover:bg-red-50"
      : idleClass;

    const link = to ? (
      <NavLink
        to={to}
        onClick={() => {
          onClose?.();
          onNavigate?.();
        }}
        aria-label={!showLabels ? label : undefined}
        className={({ isActive }) =>
          [baseCls, isActive ? accent.active : colorCls].join(" ")
        }
      >
        {content}
      </NavLink>
    ) : (
      <button
        type="button"
        onClick={() => {
          onClose?.();
          onNavigate?.();
          onClick?.();
        }}
        aria-label={!showLabels ? label : undefined}
        className={[baseCls, colorCls].join(" ")}
      >
        {content}
      </button>
    );

    return withTooltip(link, label);
  };

  return (
    <>
      {open && (
        <div
          onClick={onClose}
          className={`fixed inset-0 z-30 lg:hidden ${
            isDark ? "bg-slate-900/50" : "bg-slate-900/40"
          }`}
        />
      )}

      <aside
        className={[
          "fixed lg:sticky top-0 z-40 inset-y-0 left-0 h-screen flex flex-col shrink-0",
          asideBg,
          "transition-[width,transform] duration-300 ease-in-out",
          "w-64",
          collapsed ? "lg:w-[76px]" : "lg:w-64",
          "transform lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        ].join(" ")}
      >
        <span className={["block h-1 w-full shrink-0", accent.strip].join(" ")} />

        {/* Brand */}
        <div
          className={`h-16 px-4 flex items-center gap-2 border-b shrink-0 ${brandBorder}`}
        >
          {brand.logo && (
            <img
              src={brand.logo}
              alt={brand.name}
              className={[
                "h-8 w-8 rounded-lg p-1 object-contain shrink-0",
                accent.chip,
              ].join(" ")}
            />
          )}

          {showLabels ? (
            <div className="min-w-0">
              <div className={`font-semibold truncate ${nameClass}`}>
                {brand.name}
              </div>
              {roleLabel && (
                <div
                  className={[
                    "mt-0.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
                    accent.chip,
                    accent.chipTx,
                  ].join(" ")}
                >
                  <RoleIcon className="h-3 w-3" />
                  {roleLabel}
                </div>
              )}
            </div>
          ) : (
            roleLabel && (
              <span
                title={roleLabel}
                className={[
                  "ml-auto inline-flex items-center justify-center h-5 w-5 rounded-full",
                  accent.chip,
                  accent.chipTx,
                ].join(" ")}
              >
                <RoleIcon className="h-3 w-3" />
              </span>
            )
          )}

          {showLabels && headerSlot}

          {collapsible && (
            <button
              onClick={() => setCollapsed((v) => !v)}
              className={[
                "ml-auto hidden lg:inline-flex items-center justify-center h-8 w-8 rounded-lg transition",
                isDark
                  ? "text-slate-400 hover:text-white hover:bg-white/10"
                  : "text-slate-500 hover:text-slate-800 hover:bg-slate-100",
              ].join(" ")}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              title={collapsed ? "Expand" : "Collapse"}
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>
          )}

          <button
            onClick={onClose}
            className={`ml-auto lg:hidden ${closeClass}`}
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Nav */}
        <nav
          className={[
            "py-3 overflow-y-auto flex-1",
            showLabels ? "px-3" : "px-2",
          ].join(" ")}
        >
          {items.map((item, idx) => {
            // section header
            if (item.type === "section") {
              if (!showLabels) return null; // hide section labels when collapsed
              return (
                <div
                  key={`section-${idx}`}
                  className={[
                    "px-3 pt-4 pb-1 text-[10px] font-semibold uppercase tracking-wider",
                    sectionClass,
                    idx === 0 ? "pt-1" : "",
                  ].join(" ")}
                >
                  {item.label}
                </div>
              );
            }

            // divider
            if (item.type === "divider") {
              return (
                <div
                  key={`divider-${idx}`}
                  className={["my-2 border-t", brandBorder].join(" ")}
                />
              );
            }

            // nav item
            return <Item key={item.to} {...item} />;
          })}

          {footer && (
            <div className={["pt-2 mt-2 border-t", brandBorder].join(" ")}>
              {Array.isArray(footer)
                ? footer.map((item, idx) => (
                    <FooterItem key={item.to || `footer-${idx}`} {...item} />
                  ))
                : footer}
            </div>
          )}
        </nav>
      </aside>
    </>
  );
}