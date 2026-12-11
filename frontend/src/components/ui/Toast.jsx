import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from "lucide-react";

const ToastContext = createContext(null);

const VARIANTS = {
  success: {
    icon: CheckCircle2,
    ring: "ring-emerald-200",
    iconClass: "text-emerald-600",
    bar: "bg-emerald-500",
  },
  error: {
    icon: XCircle,
    ring: "ring-red-200",
    iconClass: "text-red-600",
    bar: "bg-red-500",
  },
  warning: {
    icon: AlertTriangle,
    ring: "ring-amber-200",
    iconClass: "text-amber-600",
    bar: "bg-amber-500",
  },
  info: {
    icon: Info,
    ring: "ring-sky-200",
    iconClass: "text-sky-600",
    bar: "bg-sky-500",
  },
};

let idCounter = 0;

export function ToastProvider({ children, max = 4, duration = 4000 }) {
  const [toasts, setToasts] = useState([]);
  const timers = useRef(new Map());

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    const timer = timers.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timers.current.delete(id);
    }
  }, []);

  const toast = useCallback(
    (message, options = {}) => {
      const id = ++idCounter;
      const entry = {
        id,
        message,
        title: options.title,
        variant: options.variant || "info",
        duration: options.duration ?? duration,
      };
      setToasts((prev) => {
        const next = [...prev, entry];
        return next.slice(-max);
      });

      if (entry.duration > 0) {
        const timer = setTimeout(() => dismiss(id), entry.duration);
        timers.current.set(id, timer);
      }
      return id;
    },
    [duration, max, dismiss]
  );

  const api = {
    toast,
    success: (message, opts) => toast(message, { ...opts, variant: "success" }),
    error: (message, opts) => toast(message, { ...opts, variant: "error" }),
    warning: (message, opts) => toast(message, { ...opts, variant: "warning" }),
    info: (message, opts) => toast(message, { ...opts, variant: "info" }),
    dismiss,
  };

  useEffect(() => {
    const map = timers.current;
    return () => {
      map.forEach((t) => clearTimeout(t));
      map.clear();
    };
  }, []);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <Toaster toasts={toasts} onDismiss={dismiss} />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside ToastProvider");
  return ctx;
}

function Toaster({ toasts, onDismiss }) {
  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      aria-live="polite"
      aria-atomic="true"
      className="fixed top-4 right-4 z-[60] flex flex-col gap-2 w-[calc(100vw-2rem)] max-w-sm pointer-events-none"
    >
      {toasts.map((t) => {
        const v = VARIANTS[t.variant] || VARIANTS.info;
        const Icon = v.icon;
        return (
          <div
            key={t.id}
            className={[
              "pointer-events-auto relative flex items-start gap-3 bg-white",
              "rounded-xl shadow-lg ring-1 ring-inset px-4 py-3 pr-10",
              "animate-[toastIn_200ms_ease-out]",
              v.ring,
            ].join(" ")}
            role="status"
          >
            <span className={`absolute left-0 top-0 bottom-0 w-1 rounded-l-xl ${v.bar}`} />
            <Icon className={`h-5 w-5 shrink-0 mt-0.5 ${v.iconClass}`} />
            <div className="min-w-0 flex-1">
              {t.title && (
                <p className="text-sm font-semibold text-slate-900">{t.title}</p>
              )}
              <p className="text-sm text-slate-700 break-words">{t.message}</p>
            </div>
            <button
              onClick={() => onDismiss(t.id)}
              aria-label="Dismiss"
              className="absolute top-2.5 right-2 p-1 rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}

      <style>{`
        @keyframes toastIn {
          from { opacity: 0; transform: translateY(-6px) }
          to   { opacity: 1; transform: none }
        }
      `}</style>
    </div>,
    document.body
  );
}