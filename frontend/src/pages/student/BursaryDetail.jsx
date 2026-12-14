import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft, Calendar, Wallet, FileCheck, Upload, CheckCircle2,
  X, FileText, ShieldCheck, AlertCircle, Award,
  GraduationCap, Lock // <-- Added Lock for disabled button
} from "lucide-react";
import { api, assetUrl } from "../../App";

export default function BursaryDetail() {
  const { id } = useParams();
  const [bursary, setBursary] = useState(null);
  const [myApps, setMyApps] = useState([]);
  const [profileDocs, setProfileDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  const [showApply, setShowApply] = useState(false);
  const [selections, setSelections] = useState({});
  const [uploading, setUploading] = useState({});
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    amount_requested: "",
    annual_fees: "",
    outstanding_balance: "",
    amount_paid: "",
    household_income: "",
    dependants: "",
    other_aid: "",
    motivation: "",
  });

  const load = () => {
    Promise.all([
      api.get(`/bursaries/${id}`),
      api.get("/student/applications"),
      api.get("/student/documents"),
    ])
      .then(([b, a, d]) => {
        setBursary(b.data.bursary);
        setMyApps(a.data.items);
        setProfileDocs(d.data.items || []);
      })
      .catch((e) => setErr(e?.response?.data?.error || e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [id]);

  const requiredDocs = bursary?.required_documents || [];

  const docsByLabel = useMemo(() => {
    const map = {};
    for (const label of requiredDocs) {
      const lower = label.toLowerCase();
      map[label] = profileDocs.filter((d) => {
        const k = (d.kind || "").toLowerCase();
        const n = (d.original_name || "").toLowerCase();
        return k === lower || n.includes(lower) || lower.includes(k);
      });
    }
    return map;
  }, [requiredDocs, profileDocs]);

  const setField = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const onPickExisting = (label, docId) =>
    setSelections((s) => ({ ...s, [label]: docId ? Number(docId) : null }));

  const onPickFile = async (label, file) => {
    if (!file) return;
    setErr("");
    setUploading((u) => ({ ...u, [label]: true }));
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("kind", label);
      const { data } = await api.post("/student/documents", fd);
      setProfileDocs((d) => [data.document, ...d]);
      setSelections((s) => ({ ...s, [label]: data.document.id }));
    } catch (e) {
      setErr(e?.response?.data?.error || e.message);
    } finally {
      setUploading((u) => ({ ...u, [label]: false }));
    }
  };

  const allSelected = requiredDocs.every((label) => selections[label]);

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    if (!allSelected) {
      setErr("Please provide all required documents.");
      return;
    }
    if (!form.motivation.trim()) {
      setErr("Motivation is required.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        bursary_id: bursary.id,
        ...Object.fromEntries(
          Object.entries(form).map(([k, v]) => [
            k,
            v === "" ? null : isNaN(Number(v)) ? v : Number(v),
          ])
        ),
        documents: requiredDocs.map((label) => ({
          kind: label,
          document_id: selections[label],
        })),
      };
      await api.post("/applications", payload);
      setShowApply(false);
      load();
    } catch (e) {
      setErr(e?.response?.data?.error || e.message);
    } finally {
      setSaving(false);
    }
  };

  // Helper to determine true status based on dates
  const getStatus = (b) => {
    if (!b) return "Loading";
    if (!b.is_published) return "Draft";
    
    // Compare dates (strip time)
    const today = new Date();
    today.setHours(0,0,0,0);
    
    if (b.open_date && new Date(b.open_date) > today) return "Upcoming";
    if (b.close_date && new Date(b.close_date) < today) return "Closed";
    return "Open";
  };

  if (loading) {
    return (
      <div className="card p-12 text-center max-w-4xl mx-auto">
        <div className="h-6 w-6 rounded-full border-2 border-slate-200 border-t-brand-600 animate-spin mx-auto" />
        <div className="text-sm text-slate-500 mt-3">Loading bursary details…</div>
      </div>
    );
  }
  
  if (err && !bursary) {
    return <div className="rounded-xl bg-red-50 text-red-700 text-sm px-3 py-2 max-w-4xl mx-auto">{err}</div>;
  }
  
  if (!bursary) return null;

  const existing = myApps.find((a) => a.bursary_id === bursary.id);
  const currentStatus = getStatus(bursary);
  const isOpen = currentStatus === "Open";
  
  const badgeMap = {
    Open: "badge-green",
    Upcoming: "badge-blue",
    Closed: "badge-gray",
    Draft: "badge-gray",
  };
  const badge = badgeMap[currentStatus] || "badge-gray";

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link
        to="/student/bursaries"
        className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 font-medium"
      >
        <ArrowLeft className="h-4 w-4" /> Back to bursaries
      </Link>

      {/* Status Banner */}
      <div className={`px-4 py-3 rounded-xl border flex items-start gap-3 ${
        currentStatus === "Open" ? "bg-green-50 border-green-200 text-green-800" :
        currentStatus === "Upcoming" ? "bg-amber-50 border-amber-200 text-amber-800" :
        "bg-slate-50 border-slate-200 text-slate-800"
      }`}>
        <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold">
            {currentStatus === "Open" ? "Applications are Open" : 
             currentStatus === "Upcoming" ? "Opening Soon" : "Applications Closed"}
          </p>
          <p className="text-sm mt-1 opacity-90">
            {currentStatus === "Open" && bursary.close_date && `Closes on ${new Date(bursary.close_date).toLocaleDateString()}`}
            {currentStatus === "Upcoming" && bursary.open_date && `Opens on ${new Date(bursary.open_date).toLocaleDateString()}`}
            {currentStatus === "Closed" && "This bursary is no longer accepting applications."}
          </p>
        </div>
      </div>

      {/* --- Main Info Card --- */}
      <div className="card overflow-hidden">
        {/* Header strip */}
        <div className="bg-slate-50 border-b border-slate-100 p-6 sm:p-8">
          <div className="flex items-center justify-between gap-3 flex-wrap mb-4">
            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider ${badge}`}>
              {currentStatus}
            </span>
            {bursary.max_amount && (
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-700 bg-white px-3 py-1 rounded-lg border border-slate-200 shadow-sm">
                <Award className="h-4 w-4 text-brand-600" />
                Up to KES {Number(bursary.max_amount).toLocaleString()}
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 leading-tight">
            {bursary.name}
          </h1>
          
          {bursary.sponsor && (
            <p className="text-sm text-slate-600 mt-2 flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-green-600" />
              Sponsored by {bursary.sponsor}
            </p>
          )}

          <div className="mt-5 grid sm:grid-cols-2 gap-4">
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <Calendar className="h-4 w-4 text-slate-400" />
              <span>
                {bursary.open_date || "Open"} → {bursary.close_date || "No deadline"}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 text-sm text-slate-600">
              <GraduationCap className="h-4 w-4 text-slate-400" />
              {bursary.levels.length === 0 ? (
                <span>All levels accepted</span>
              ) : (
                bursary.levels.map((l) => (
                  <span key={l} className="bg-slate-200 text-slate-700 px-2 py-0.5 rounded text-xs font-medium">
                    {l}
                  </span>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Details body */}
        <div className="p-6 sm:p-8 space-y-8">
          {bursary.description && (
            <div>
              <h3 className="text-base font-semibold text-slate-900 mb-2">About this bursary</h3>
              <p className="text-slate-700 whitespace-pre-line text-sm leading-relaxed">
                {bursary.description}
              </p>
            </div>
          )}

          {bursary.eligibility && (
            <div className="rounded-xl bg-blue-50/50 p-5 border border-blue-100">
              <h3 className="text-sm font-semibold text-blue-900 mb-2 flex items-center gap-2">
                <AlertCircle className="h-4 w-4" /> Eligibility Criteria
              </h3>
              <p className="text-sm text-blue-800 whitespace-pre-line leading-relaxed">
                {bursary.eligibility}
              </p>
            </div>
          )}

          {requiredDocs.length > 0 && (
            <div>
              <h3 className="text-base font-semibold text-slate-900 mb-3 flex items-center gap-2">
                <FileCheck className="h-4 w-4 text-brand-600" /> Required Documents
              </h3>
              <ul className="grid sm:grid-cols-2 gap-2">
                {requiredDocs.map((d) => (
                  <li key={d} className="flex items-center gap-2 text-sm text-slate-700 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                    <FileText className="h-4 w-4 text-slate-400 shrink-0" />
                    {d}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Action Footer */}
        <div className="p-6 border-t border-slate-100 bg-slate-50/50">
          {existing ? (
            <div className="rounded-xl bg-green-50 border border-green-200 text-green-800 text-sm p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-green-600" />
                <span>You already applied to this bursary. Status: <b>{existing.status}</b>.</span>
              </div>
              <Link
                to={`/student/applications/${existing.id}`}
                className="btn-ghost bg-white border-green-200 text-green-800 hover:bg-green-100 whitespace-nowrap"
              >
                View application
              </Link>
            </div>
          ) : !isOpen ? (
            <button
              disabled
              className="w-full py-3 text-base font-medium rounded-xl bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed flex items-center justify-center gap-2"
            >
              <Lock className="h-5 w-5" />
              {currentStatus === "Upcoming" ? "Applications Not Yet Open" : "Applications Closed"}
            </button>
          ) : !showApply ? (
            <button
              onClick={() => setShowApply(true)}
              className="btn-primary w-full py-3 text-base shadow-md"
            >
              Start Application
            </button>
          ) : null}
        </div>
      </div>

      {/* --- Inline Application Form --- */}
      {showApply && !existing && isOpen && (
        <div className="card p-6 sm:p-8 border-2 border-brand-100 shadow-lg animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Application Form</h2>
              <p className="text-sm text-slate-500 mt-1">Complete the details below to submit your application.</p>
            </div>
            <button
              type="button"
              onClick={() => setShowApply(false)}
              className="p-2 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {err && (
            <div className="mb-6 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm p-4 flex items-center gap-2">
              <AlertCircle className="h-5 w-5 shrink-0" />
              {err}
            </div>
          )}

          <form onSubmit={submit} className="space-y-8">
            {/* Documents Section */}
            {requiredDocs.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-slate-900 mb-1">1. Upload Documents</h3>
                <p className="text-sm text-slate-500 mb-4">
                  Attach clear scans. You can pick from files you've already uploaded to your profile, or upload new ones.
                </p>

                <div className="space-y-3">
                  {requiredDocs.map((label) => {
                    const existingDocs = docsByLabel[label] || [];
                    const selectedId = selections[label];
                    const selectedDoc = existingDocs.find((d) => d.id === selectedId);
                    const isUploading = uploading[label];
                    
                    return (
                      <div
                        key={label}
                        className={`rounded-xl border p-4 transition-colors ${
                          selectedId ? "border-green-200 bg-green-50/30" : "border-slate-200"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <div className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                             <FileText className="h-4 w-4 text-slate-400" /> {label}
                          </div>
                          {selectedId ? (
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-green-700 bg-green-100 px-2 py-0.5 rounded-full">
                              <CheckCircle2 className="h-3.5 w-3.5" /> Ready
                            </span>
                          ) : (
                            <span className="text-xs font-medium text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">Required</span>
                          )}
                        </div>

                        <div className="grid sm:grid-cols-2 gap-3">
                          <select
                            className="input bg-white"
                            value={selectedId || ""}
                            onChange={(e) => onPickExisting(label, e.target.value)}
                          >
                            <option value="">— select from my profile —</option>
                            {existingDocs.map((d) => (
                              <option key={d.id} value={d.id}>
                                {d.original_name}
                              </option>
                            ))}
                          </select>

                          <label
                            className={`h-10 rounded-xl border-2 border-dashed flex items-center justify-center cursor-pointer transition bg-white ${
                              isUploading
                                ? "border-slate-200 text-slate-400"
                                : "border-slate-300 hover:border-brand-400 hover:bg-brand-50"
                            }`}
                          >
                            <input
                              type="file"
                              accept="image/png,image/jpeg,image/webp,application/pdf"
                              className="hidden"
                              disabled={isUploading}
                              onChange={(e) =>
                                onPickFile(label, e.target.files?.[0] || null)
                              }
                            />
                            <span className="text-xs font-medium text-slate-600 inline-flex items-center gap-1.5">
                              <Upload className="h-3.5 w-3.5" />
                              {isUploading ? "Uploading…" : "Upload new file"}
                            </span>
                          </label>
                        </div>

                        {selectedDoc && (
                          <div className="flex items-center gap-3 mt-3 pt-3 border-t border-green-200/50">
                            {(selectedDoc.mime || "").startsWith("image/") ? (
                              <img
                                src={
                                  selectedDoc.url && selectedDoc.url.startsWith("http")
                                    ? selectedDoc.url
                                    : assetUrl(`student/documents/${selectedDoc.id}/download`)
                                }
                                alt={selectedDoc.original_name}
                                className="h-10 w-10 rounded object-cover border border-slate-200 shadow-sm"
                              />
                            ) : (
                              <div className="h-10 w-10 rounded bg-slate-100 grid place-items-center text-slate-500 border border-slate-200">
                                <FileText className="h-5 w-5" />
                              </div>
                            )}
                            <div className="min-w-0">
                              <div className="text-xs text-slate-500">Attached file</div>
                              <div className="text-sm text-slate-800 font-medium truncate">
                                {selectedDoc.original_name}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Financial Info Section */}
            <div>
              <h3 className="text-lg font-semibold text-slate-900 mb-1">2. Financial Information</h3>
              <p className="text-sm text-slate-500 mb-4">Provide details about your current school fees and household income.</p>
              
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="label">Amount requested (KES) *</label>
                  <input
                    type="number"
                    className="input"
                    value={form.amount_requested}
                    onChange={(e) => setField("amount_requested", e.target.value)}
                    placeholder="e.g. 25000"
                  />
                </div>
                <div>
                  <label className="label">Annual school fees (KES)</label>
                  <input
                    type="number"
                    className="input"
                    value={form.annual_fees}
                    onChange={(e) => setField("annual_fees", e.target.value)}
                  />
                </div>
                <div>
                  <label className="label">Outstanding balance (KES)</label>
                  <input
                    type="number"
                    className="input"
                    value={form.outstanding_balance}
                    onChange={(e) => setField("outstanding_balance", e.target.value)}
                  />
                </div>
                <div>
                  <label className="label">Amount already paid (KES)</label>
                  <input
                    type="number"
                    className="input"
                    value={form.amount_paid}
                    onChange={(e) => setField("amount_paid", e.target.value)}
                  />
                </div>
                <div>
                  <label className="label">Household monthly income (KES)</label>
                  <input
                    type="number"
                    className="input"
                    value={form.household_income}
                    onChange={(e) => setField("household_income", e.target.value)}
                  />
                </div>
                <div>
                  <label className="label">Number of dependants</label>
                  <input
                    type="number"
                    className="input"
                    value={form.dependants}
                    onChange={(e) => setField("dependants", e.target.value)}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="label">Other financial aid received</label>
                  <input
                    className="input"
                    value={form.other_aid}
                    onChange={(e) => setField("other_aid", e.target.value)}
                    placeholder="e.g. CDF Bursary, Church Sponsorship..."
                  />
                </div>
              </div>
            </div>

            {/* Motivation Section */}
            <div>
              <h3 className="text-lg font-semibold text-slate-900 mb-1">3. Motivation Statement</h3>
              <p className="text-sm text-slate-500 mb-4">
                Explain why you need this bursary and how it will help your education.
              </p>
              <textarea
                className="input min-h-[120px]"
                value={form.motivation}
                onChange={(e) => setField("motivation", e.target.value)}
                placeholder="Write a short paragraph explaining your circumstances..."
              />
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowApply(false)}
                className="btn-ghost"
              >
                Cancel
              </button>
              <button
                disabled={saving || !allSelected || !form.motivation.trim()}
                className="btn-primary px-8"
              >
                {saving ? "Submitting…" : "Submit Application"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}