import { forwardRef, useId } from "react";

const Textarea = forwardRef(function Textarea(
  {
    label,
    error,
    hint,
    rows = 4,
    id,
    className = "",
    containerClassName = "",
    ...props
  },
  ref
) {
  const autoId = useId();
  const inputId = id || `textarea-${autoId}`;
  const describedBy = error
    ? `${inputId}-error`
    : hint
    ? `${inputId}-hint`
    : undefined;

  return (
    <div className={`w-full ${containerClassName}`}>
      {label && (
        <label htmlFor={inputId} className="block mb-1.5 text-sm font-medium text-slate-700">
          {label}
        </label>
      )}

      <textarea
        ref={ref}
        id={inputId}
        rows={rows}
        aria-invalid={!!error || undefined}
        aria-describedby={describedBy}
        className={[
          "w-full rounded-xl border bg-white text-sm text-slate-900 placeholder:text-slate-400",
          "px-3 py-2.5 transition-colors focus:outline-none focus:ring-2 resize-y",
          error
            ? "border-red-300 focus:border-red-400 focus:ring-red-100"
            : "border-slate-300 focus:border-brand-500 focus:ring-brand-100",
          "disabled:bg-slate-50 disabled:text-slate-500 disabled:cursor-not-allowed",
          className,
        ].join(" ")}
        {...props}
      />

      {error ? (
        <p id={`${inputId}-error`} className="mt-1.5 text-xs text-red-600">{error}</p>
      ) : hint ? (
        <p id={`${inputId}-hint`} className="mt-1.5 text-xs text-slate-500">{hint}</p>
      ) : null}
    </div>
  );
});

export default Textarea;