const COLORS = {
  brand: "bg-brand-600",
  success: "bg-emerald-600",
  warning: "bg-amber-500",
  danger: "bg-red-600",
};

export default function ProgressBar({
  value = 0,
  max = 100,
  color = "brand",
  showLabel = false,
  label,
  size = "md",
  className = "",
}) {
  const pct = Math.max(0, Math.min(100, (Number(value) / Number(max || 1)) * 100));
  const height = size === "sm" ? "h-1.5" : size === "lg" ? "h-3" : "h-2";

  return (
    <div className={`w-full ${className}`}>
      {(showLabel || label) && (
        <div className="flex items-center justify-between mb-1.5 text-xs text-slate-600">
          <span>{label}</span>
          {showLabel && <span className="font-medium text-slate-700">{Math.round(pct)}%</span>}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        className={`w-full ${height} rounded-full bg-slate-100 overflow-hidden`}
      >
        <div
          className={`h-full ${COLORS[color] || COLORS.brand} rounded-full transition-[width] duration-500 ease-out`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}