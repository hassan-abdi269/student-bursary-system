const SIZES = {
  xs: "h-3 w-3 border",
  sm: "h-4 w-4 border-2",
  md: "h-6 w-6 border-2",
  lg: "h-8 w-8 border-[3px]",
  xl: "h-12 w-12 border-4",
};

export default function Spinner({ size = "md", className = "", label = "Loading" }) {
  return (
    <span
      role="status"
      aria-label={label}
      className={`inline-block animate-spin rounded-full border-slate-200 border-t-brand-600 ${SIZES[size]} ${className}`}
    />
  );
}

export function FullPageSpinner({ label = "Loading…" }) {
  return (
    <div className="min-h-[40vh] grid place-items-center">
      <div className="flex flex-col items-center gap-3 text-slate-500">
        <Spinner size="lg" />
        <span className="text-sm">{label}</span>
      </div>
    </div>
  );
}