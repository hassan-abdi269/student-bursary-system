import { useCallback, useRef, useState } from "react";
import { UploadCloud, File as FileIcon, X, CheckCircle2, AlertCircle } from "lucide-react";

const DEFAULT_ACCEPT = ".pdf,.jpg,.jpeg,.png,.doc,.docx";
const DEFAULT_MAX_MB = 5;

function humanSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function matchesAccept(file, accept) {
  if (!accept) return true;
  const parts = accept.split(",").map((s) => s.trim().toLowerCase());
  const name = file.name.toLowerCase();
  const type = (file.type || "").toLowerCase();
  return parts.some((p) => {
    if (p.startsWith(".")) return name.endsWith(p);
    if (p.endsWith("/*")) return type.startsWith(p.slice(0, -1));
    return type === p;
  });
}

export default function FileUploader({
  accept = DEFAULT_ACCEPT,
  maxSizeMB = DEFAULT_MAX_MB,
  multiple = false,
  label,
  hint,
  onFilesChange,
  disabled = false,
  className = "",
}) {
  const [dragging, setDragging] = useState(false);
  const [items, setItems] = useState([]); // { id, file, error }
  const inputRef = useRef(null);

  const maxBytes = maxSizeMB * 1024 * 1024;

  const validate = (file) => {
    if (!matchesAccept(file, accept)) return "File type not allowed.";
    if (file.size > maxBytes) return `File exceeds ${maxSizeMB} MB.`;
    return null;
  };

  const processFiles = useCallback(
    (fileList) => {
      const incoming = Array.from(fileList || []);
      const next = incoming.map((file) => ({
        id: `${file.name}-${file.size}-${file.lastModified}-${Math.random().toString(36).slice(2, 8)}`,
        file,
        error: validate(file),
      }));

      setItems((prev) => {
        const combined = multiple ? [...prev, ...next] : next.slice(0, 1);
        onFilesChange?.(combined.filter((i) => !i.error).map((i) => i.file));
        return combined;
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [accept, maxBytes, multiple, onFilesChange]
  );

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    if (disabled) return;
    processFiles(e.dataTransfer.files);
  };

  const handleSelect = (e) => {
    processFiles(e.target.files);
    e.target.value = ""; // allow re-selecting the same file
  };

  const removeItem = (id) => {
    setItems((prev) => {
      const next = prev.filter((i) => i.id !== id);
      onFilesChange?.(next.filter((i) => !i.error).map((i) => i.file));
      return next;
    });
  };

  return (
    <div className={className}>
      {label && (
        <label className="block mb-1.5 text-sm font-medium text-slate-700">{label}</label>
      )}

      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => !disabled && inputRef.current?.click()}
        role="button"
        tabIndex={disabled ? -1 : 0}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && !disabled) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        className={[
          "relative flex flex-col items-center justify-center text-center",
          "border-2 border-dashed rounded-2xl px-6 py-8 cursor-pointer",
          "transition-colors",
          disabled
            ? "border-slate-200 bg-slate-50 cursor-not-allowed"
            : dragging
            ? "border-brand-400 bg-brand-50"
            : "border-slate-300 bg-white hover:border-brand-400 hover:bg-brand-50/40",
        ].join(" ")}
      >
        <UploadCloud
          className={`h-8 w-8 mb-2 ${dragging ? "text-brand-600" : "text-slate-400"}`}
        />
        <p className="text-sm font-medium text-slate-700">
          <span className="text-brand-600">Click to upload</span>{" "}
          <span className="text-slate-500">or drag and drop</span>
        </p>
        <p className="mt-1 text-xs text-slate-500">
          {hint || `${accept.replace(/\./g, "").toUpperCase()} · up to ${maxSizeMB} MB`}
        </p>

        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={handleSelect}
          disabled={disabled}
          className="sr-only"
        />
      </div>

      {items.length > 0 && (
        <ul className="mt-3 space-y-2">
          {items.map(({ id, file, error }) => (
            <li
              key={id}
              className={[
                "flex items-center gap-3 rounded-xl border px-3 py-2",
                error ? "border-red-200 bg-red-50" : "border-slate-200 bg-white",
              ].join(" ")}
            >
              <span
                className={[
                  "h-9 w-9 rounded-lg grid place-items-center shrink-0",
                  error ? "bg-red-100 text-red-600" : "bg-slate-100 text-slate-500",
                ].join(" ")}
              >
                <FileIcon className="h-4 w-4" />
              </span>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-slate-800 truncate">{file.name}</p>
                <p className={`text-xs ${error ? "text-red-600" : "text-slate-500"}`}>
                  {error ? error : humanSize(file.size)}
                </p>
              </div>

              {!error && <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />}
              {error && <AlertCircle className="h-5 w-5 text-red-500 shrink-0" />}

              <button
                type="button"
                onClick={() => removeItem(id)}
                aria-label="Remove file"
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}