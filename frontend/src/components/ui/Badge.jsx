const VARIANTS = {
  neutral:  "bg-slate-100 text-slate-700 ring-slate-200",
  brand:    "bg-brand-50 text-brand-700 ring-brand-200",
  success:  "bg-emerald-50 text-emerald-700 ring-emerald-200",
  warning:  "bg-amber-50 text-amber-700 ring-amber-200",
  danger:   "bg-red-50 text-red-700 ring-red-200",
  info:     "bg-sky-50 text-sky-700 ring-sky-200",
};

const STATUS_MAP = {
  pending:        "warning",
  submitted:      "info",
  under_review:   "info",
  "under-review": "info",
  in_review:      "info",
  approved:       "success",
  awarded:        "success",
  disbursed:      "success",
  rejected:       "danger",
  declined:       "danger",
  withdrawn:      "neutral",
  draft:          "neutral",
  active:         "success",
  closed:         "neutral",
  inactive:       "neutral",
};

export default function Badge({
  variant,
  status,
  dot = false,
  className = "",
  children,
  ...props
}) {
  const resolvedVariant =
    variant || (status && STATUS_MAP[String(status).toLowerCase()]) || "neutral";

  return (
    <span
      className={[
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5",
        "text-xs font-medium ring-1 ring-inset whitespace-nowrap",
        VARIANTS[resolvedVariant] || VARIANTS.neutral,
        className,
      ].join(" ")}
      {...props}
    >
      {dot && (
        <span
          className={`h-1.5 w-1.5 rounded-full ${
            resolvedVariant === "success"
              ? "bg-emerald-500"
              : resolvedVariant === "danger"
              ? "bg-red-500"
              : resolvedVariant === "warning"
              ? "bg-amber-500"
              : resolvedVariant === "info"
              ? "bg-sky-500"
              : resolvedVariant === "brand"
              ? "bg-brand-500"
              : "bg-slate-400"
          }`}
        />
      )}
      {children ?? formatStatus(status)}
    </span>
  );
}

function formatStatus(status) {
  if (!status) return "";
  return String(status)
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}