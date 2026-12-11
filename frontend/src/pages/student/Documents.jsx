import { useEffect, useRef, useState, useMemo } from "react";
import {
  FileText, Upload, Download, Trash2, X, AlertCircle, CheckCircle2,
  FileImage, File as FileIcon, FolderOpen, ZoomIn,
} from "lucide-react";
import { api } from "../../App";

const API_ORIGIN = "http://localhost:5000/api";

const KINDS = [
  "National ID", "Birth certificate", "Passport", "Student ID",
  "Admission letter", "Academic transcripts", "KCSE certificate",
  "KCPE certificate", "Professional certificate", "Other supporting document",
];

const MAX = 5 * 1024 * 1024;
const ALLOWED = ["application/pdf", "image/jpeg", "image/png", "image/jpg"];

const fmtSize = (b) =>
  b < 1024 * 1024
    ? `${(b / 1024).toFixed(1)} KB`
    : `${(b / 1024 / 1024).toFixed(1)} MB`;

const isImage = (mime) => (mime || "").startsWith("image/");
const isPdf = (mime) => mime === "application/pdf";

/* ---------- Document card ---------- */
function DocumentCard({ doc, onDelete, onPreview }) {
  const img = isImage(doc.mime);
  const pdf = isPdf(doc.mime);
  
  // Use /download for students so the browser can render it (student auth allows this)
  const fileUrl = `${API_ORIGIN}/student/documents/${doc.id}/download`;

  return (
    <div className="rounded-xl border border-slate-200 overflow-hidden bg-white hover:shadow-md transition group">
      {/* header */}
      <div className="px-3 py-2 border-b border-slate-100 flex items-center justify-between gap-2 bg-slate-50">
        <div className="text-xs font-semibold text-slate-700 truncate">
          {doc.kind}
        </div>
        <div className="flex items-center gap-1">
          <a
            href={fileUrl}
            target="_blank"
            rel="noreferrer"
            className="p-1 rounded text-slate-400 hover:text-brand-700 hover:bg-white transition"
            title="Download"
          >
            <Download className="h-3.5 w-3.5" />
          </a>
          <button
            onClick={() => onDelete(doc)}
            className="p-1 rounded text-slate-400 hover:text-red-600 hover:bg-white transition"
            title="Delete"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* preview */}
      {img ? (
        <button
          type="button"
          onClick={() => onPreview({ url: fileUrl, title: doc.kind, name: doc.original_name })}
          className="block w-full h-36 bg-slate-100 cursor-zoom-in overflow-hidden relative group/img"
        >
          <img
            src={fileUrl}
            alt={doc.original_name}
            className="w-full h-full object-cover group-hover/img:scale-105 transition"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-slate-900/0 group-hover/img:bg-slate-900/20 transition flex items-center justify-center">
            <ZoomIn className="h-5 w-5 text-white opacity-0 group-hover/img:opacity-100 transition" />
          </div>
        </button>
      ) : pdf ? (
        <a
          href={fileUrl}
          target="_blank"
          rel="noreferrer"
          className="block w-full h-36 bg-gradient-to-br from-red-50 to-red-100 hover:from-red-100 hover:to-red-200 grid place-items-center transition"
        >
          <div className="text-center text-red-600">
            <FileText className="h-10 w-10 mx-auto mb-1.5" />
            <div className="text-xs font-medium">PDF document</div>
            <div className="text-[10px] text-red-500 mt-0.5">Click to open</div>
          </div>
        </a>
      ) : (
        <a
          href={fileUrl}
          target="_blank"
          rel="noreferrer"
          className="block w-full h-36 bg-slate-50 hover:bg-slate-100 grid place-items-center transition"
        >
          <div className="text-center text-slate-500">
            <FileIcon className="h-10 w-10 mx-auto mb-1.5" />
            <div className="text-xs font-medium">Document</div>
          </div>
        </a>
      )}

      {/* meta */}
      <div className="px-3 py-2">
        <div className="text-xs text-slate-700 truncate" title={doc.original_name}>
          {doc.original_name}
        </div>
        <div className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1.5">
          <span>{fmtSize(doc.size)}</span>
          <span>·</span>
          <span>{new Date(doc.created_at).toLocaleDateString()}</span>
        </div>
      </div>
    </div>
  );
}

/* ---------- Drag-drop upload zone ---------- */
function UploadZone({ onUpload, busy, err }) {
  const [kind, setKind] = useState(KINDS[0]);
  const [dragging, setDragging] = useState(false);
  const [preview, setPreview] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const fileRef = useRef(null);

  const validate = (file) => {
    if (!file) return "Choose a file first.";
    if (file.size > MAX) return "File must be 5 MB or smaller.";
    if (!ALLOWED.includes(file.type))
      return "Only PDF, JPG, JPEG, PNG allowed.";
    return null;
  };

  const handleFile = (file) => {
    const error = validate(file);
    if (error) {
      onUpload({ error });
      return;
    }
    setSelectedFile(file);
    if (isImage(file.type)) {
      setPreview(URL.createObjectURL(file));
    } else {
      setPreview(null);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragging(false);
  };

  const clearSelection = () => {
    setSelectedFile(null);
    setPreview(null);
    if (fileRef.current) fileRef.current.value = "";
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      onUpload({ error: "Choose a file first." });
      return;
    }
    const ok = await onUpload({ file: selectedFile, kind });
    if (ok) clearSelection();
  };

  return (
    <div className="card overflow-hidden">
      <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-100">
        <div className="h-10 w-10 rounded-xl bg-brand-50 text-brand-600 grid place-items-center">
          <Upload className="h-5 w-5" />
        </div>
        <div className="flex-1">
          <h2 className="font-semibold text-slate-900">Upload a document</h2>
          <p className="text-xs text-slate-500">
            PDF, JPG, JPEG, PNG · max 5 MB per file
          </p>
        </div>
      </div>

      <form onSubmit={submit} className="p-5 space-y-4">
        <div>
          <label className="label">Document type</label>
          <select
            className="input"
            value={kind}
            onChange={(e) => setKind(e.target.value)}
          >
            {KINDS.map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </div>

        {/* drop zone */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileRef.current?.click()}
          className={[
            "relative rounded-2xl border-2 border-dashed p-6 text-center cursor-pointer transition",
            dragging
              ? "border-brand-500 bg-brand-50"
              : "border-slate-300 hover:border-brand-400 hover:bg-slate-50",
          ].join(" ")}
        >
          <input
            type="file"
            ref={fileRef}
            accept=".pdf,.jpg,.jpeg,.png"
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0] || null)}
          />

          {selectedFile ? (
            <div className="flex items-center gap-4">
              {preview ? (
                <img
                  src={preview}
                  alt="Preview"
                  className="h-20 w-20 rounded-lg object-cover border border-slate-200 shrink-0"
                />
              ) : (
                <div className="h-20 w-20 rounded-lg bg-slate-100 grid place-items-center shrink-0">
                  <FileText className="h-8 w-8 text-slate-400" />
                </div>
              )}
              <div className="flex-1 min-w-0 text-left">
                <div className="font-medium text-slate-900 truncate">
                  {selectedFile.name}
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {fmtSize(selectedFile.size)} · {selectedFile.type || "unknown"}
                </div>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  clearSelection();
                }}
                className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition shrink-0"
                title="Remove"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div>
              <div className="h-14 w-14 rounded-2xl bg-brand-50 text-brand-600 grid place-items-center mx-auto mb-3">
                <Upload className="h-6 w-6" />
              </div>
              <div className="font-medium text-slate-900">
                {dragging ? "Drop file here" : "Drag & drop or click to upload"}
              </div>
              <div className="text-xs text-slate-500 mt-1">
                PDF, JPG, JPEG, PNG · up to 5 MB
              </div>
            </div>
          )}
        </div>

        {err && (
          <div className="rounded-xl bg-red-50 text-red-700 text-sm px-3 py-2 flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {err}
          </div>
        )}

        <div className="flex justify-end gap-2">
          {selectedFile && (
            <button
              type="button"
              onClick={clearSelection}
              className="btn-ghost"
              disabled={busy}
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            className="btn-primary"
            disabled={busy || !selectedFile}
          >
            {busy ? (
              <>
                <div className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                Uploading…
              </>
            ) : (
              <>
                <Upload className="h-4 w-4" /> Upload document
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

/* ---------- Main page ---------- */
export default function Documents() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [uploadErr, setUploadErr] = useState("");
  const [confirmDel, setConfirmDel] = useState(null);
  const [lightbox, setLightbox] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/student/documents");
      setItems(data.items);
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  /* called by UploadZone — returns true on success so it can clear itself */
  const handleUpload = async ({ file, kind, error }) => {
    if (error) {
      setUploadErr(error);
      return false;
    }
    setUploadErr("");
    setErr("");
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("kind", kind);
      await api.post("/student/documents", fd);
      await load();
      return true;
    } catch (ex) {
      setUploadErr(ex.message);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const onDelete = async (id) => {
    try {
      await api.delete(`/student/documents/${id}`);
      setConfirmDel(null);
      await load();
    } catch (ex) {
      setErr(ex.message);
    }
  };

  /* stats for the header */
  const stats = useMemo(() => {
    const total = items.length;
    const images = items.filter((d) => isImage(d.mime)).length;
    const pdfs = items.filter((d) => isPdf(d.mime)).length;
    const totalSize = items.reduce((a, d) => a + (d.size || 0), 0);
    return { total, images, pdfs, totalSize };
  }, [items]);

  return (
    <div className="space-y-6 max-w-5xl">
      {err && (
        <div className="rounded-xl bg-red-50 text-red-700 text-sm px-3 py-2 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {err}
        </div>
      )}

      {/* stats strip */}
      {items.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="card p-4 flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-brand-50 text-brand-600 grid place-items-center">
              <FolderOpen className="h-4 w-4" />
            </div>
            <div>
              <div className="text-lg font-bold text-slate-900 tabular-nums">
                {stats.total}
              </div>
              <div className="text-[11px] text-slate-500">Total files</div>
            </div>
          </div>
          <div className="card p-4 flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-blue-50 text-blue-600 grid place-items-center">
              <FileImage className="h-4 w-4" />
            </div>
            <div>
              <div className="text-lg font-bold text-slate-900 tabular-nums">
                {stats.images}
              </div>
              <div className="text-[11px] text-slate-500">Images</div>
            </div>
          </div>
          <div className="card p-4 flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-red-50 text-red-600 grid place-items-center">
              <FileText className="h-4 w-4" />
            </div>
            <div>
              <div className="text-lg font-bold text-slate-900 tabular-nums">
                {stats.pdfs}
              </div>
              <div className="text-[11px] text-slate-500">PDFs</div>
            </div>
          </div>
          <div className="card p-4 flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-slate-100 text-slate-600 grid place-items-center">
              <CheckCircle2 className="h-4 w-4" />
            </div>
            <div>
              <div className="text-lg font-bold text-slate-900 tabular-nums">
                {fmtSize(stats.totalSize)}
              </div>
              <div className="text-[11px] text-slate-500">Total size</div>
            </div>
          </div>
        </div>
      )}

      {/* upload zone */}
      <UploadZone onUpload={handleUpload} busy={busy} err={uploadErr} />

      {/* documents grid */}
      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-slate-900">My documents</h2>
            <p className="text-xs text-slate-500">
              {items.length === 0
                ? "Nothing uploaded yet"
                : `${items.length} document${items.length !== 1 ? "s" : ""} uploaded`}
            </p>
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center">
            <div className="h-6 w-6 rounded-full border-2 border-slate-200 border-t-brand-600 animate-spin mx-auto" />
            <div className="text-sm text-slate-500 mt-3">Loading documents…</div>
          </div>
        ) : items.length === 0 ? (
          <div className="p-12 text-center">
            <div className="h-16 w-16 rounded-2xl bg-slate-100 text-slate-400 grid place-items-center mx-auto mb-4">
              <FolderOpen className="h-7 w-7" />
            </div>
            <h3 className="font-semibold text-slate-900">No documents yet</h3>
            <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
              Upload your KCSE certificate, admission letter, fee structure, and
              other supporting documents. You'll pick from these when applying
              for bursaries.
            </p>
          </div>
        ) : (
          <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map((d) => (
              <DocumentCard
                key={d.id}
                doc={d}
                onDelete={(doc) => setConfirmDel(doc)}
                onPreview={(payload) => setLightbox(payload)}
              />
            ))}
          </div>
        )}
      </div>

      {/* delete confirmation */}
      {confirmDel && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 grid place-items-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <div className="flex items-center gap-3 mb-3">
              <div className="h-10 w-10 rounded-xl bg-red-50 text-red-600 grid place-items-center">
                <AlertCircle className="h-5 w-5" />
              </div>
              <h3 className="font-semibold text-slate-900">Delete document?</h3>
            </div>
            <p className="text-sm text-slate-600 mb-5">
              <b>{confirmDel.original_name}</b> will be permanently removed from
              your profile. Any applications that use it will no longer have
              access.
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setConfirmDel(null)}
                className="btn-ghost"
              >
                Cancel
              </button>
              <button
                onClick={() => onDelete(confirmDel.id)}
                className="btn-danger"
              >
                <Trash2 className="h-4 w-4" /> Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* image lightbox */}
      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 bg-slate-900/90 grid place-items-center p-4 cursor-zoom-out"
        >
          <button
            onClick={() => setLightbox(null)}
            className="absolute top-4 right-4 p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={lightbox.url}
            alt={lightbox.name}
            className="max-h-[85vh] max-w-[90vw] w-auto rounded-lg shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/90 text-sm text-center px-4">
            <div className="font-medium">{lightbox.title}</div>
            <div className="text-xs text-white/60 mt-0.5">{lightbox.name}</div>
          </div>
        </div>
      )}
    </div>
  );
}