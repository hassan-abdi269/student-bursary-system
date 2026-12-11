import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft, FileText, CheckCircle2, XCircle, Download, X,
  User, GraduationCap, DollarSign, AlertCircle, FileImage,
  ExternalLink, ShieldCheck, Mail, Phone
} from "lucide-react";
import { api } from "../../App";

const API_ORIGIN = "http://localhost:5000/api";

export default function ApplicationReview() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [app, setApp] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");
  const [lightbox, setLightbox] = useState(null);

  useEffect(() => {
    api
      .get(`/admin/applications/${id}`)
      .then(({ data }) => setApp(data.application))
      .catch((e) => setErr(e?.response?.data?.error || e.message))
      .finally(() => setLoading(false));
  }, [id]);

  const decide = async (newStatus) => {
    if (!feedback.trim() && newStatus === "Rejected") {
      if (!window.confirm("Are you sure you want to reject without providing a reason?")) {
        return;
      }
    }
    
    setSaving(true);
    setErr("");
    try {
      await api.post(`/admin/applications/${id}/review`, {
        new_status: newStatus,
        reason: feedback,
      });
      navigate("/admin/applications");
    } catch (e) {
      setErr(e?.response?.data?.error || e.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="card p-12 text-center max-w-5xl mx-auto">
        <div className="h-6 w-6 rounded-full border-2 border-slate-200 border-t-brand-600 animate-spin mx-auto" />
        <div className="text-sm text-slate-500 mt-3">Loading application details…</div>
      </div>
    );
  }
  
  if (err && !app) {
    return <div className="rounded-xl bg-red-50 text-red-700 text-sm px-3 py-2 max-w-5xl mx-auto">{err}</div>;
  }
  
  if (!app) return null;

  const docs = app.documents || [];
  const showActions = !["Approved", "Rejected"].includes(app.status);
  const student = app.student || {};

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <Link
        to="/admin/applications"
        className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 font-medium"
      >
        <ArrowLeft className="h-4 w-4" /> Back to applications
      </Link>

      {err && (
        <div className="rounded-xl bg-red-50 text-red-700 text-sm px-3 py-2 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" /> {err}
        </div>
      )}

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Left Column: Application Data */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Header Card */}
          <div className="card p-6 border-t-4 border-t-brand-500">
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div>
                <div className="text-xs text-slate-500 font-mono font-medium px-2 py-0.5 bg-slate-100 rounded inline-block mb-2">
                  REF: {app.ref}
                </div>
                <h1 className="text-2xl font-bold text-slate-900">{app.bursary_name}</h1>
                <div className="text-sm text-slate-500 mt-1">
                  Submitted on {new Date(app.submitted_at).toLocaleString()}
                </div>
              </div>
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${
                app.status === "Approved" ? "bg-green-50 text-green-700 border-green-200" :
                app.status === "Rejected" ? "bg-red-50 text-red-700 border-red-200" :
                "bg-blue-50 text-blue-700 border-blue-200"
              }`}>
                {app.status}
              </span>
            </div>
          </div>

          {/* Applicant Details (If available) */}
          {student.user && (
            <div className="card p-6">
              <h3 className="text-sm font-semibold text-slate-900 mb-4 flex items-center gap-2 uppercase tracking-wide">
                <User className="h-4 w-4 text-slate-400" /> Applicant Information
              </h3>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <div className="text-xs text-slate-500">Full Name</div>
                  <div className="font-medium text-slate-900">{student.user.full_name}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Student Ref</div>
                  <div className="font-mono text-slate-900">{student.user.student_ref}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Email Address</div>
                  <div className="text-slate-900 flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5 text-slate-400" /> {student.user.email}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Phone Number</div>
                  <div className="text-slate-900 flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-slate-400" /> {student.user.phone || "—"}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Financials & Motivation */}
          <div className="card p-6 space-y-6">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2 uppercase tracking-wide">
                <DollarSign className="h-4 w-4 text-slate-400" /> Financial Breakdown
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">Amount Requested</div>
                  <div className="font-bold text-slate-900 text-lg">KES {Number(app.amount_requested || 0).toLocaleString()}</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">Annual Fees</div>
                  <div className="font-medium text-slate-900 text-sm">KES {Number(app.annual_fees || 0).toLocaleString()}</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">Outstanding Balance</div>
                  <div className="font-medium text-slate-900 text-sm">KES {Number(app.outstanding_balance || 0).toLocaleString()}</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">Amount Paid</div>
                  <div className="font-medium text-slate-900 text-sm">KES {Number(app.amount_paid || 0).toLocaleString()}</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">Household Income</div>
                  <div className="font-medium text-slate-900 text-sm">KES {Number(app.household_income || 0).toLocaleString()}</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">Dependants</div>
                  <div className="font-medium text-slate-900 text-sm">{app.dependants || 0}</div>
                </div>
              </div>
              {app.other_aid && (
                <div className="mt-3 text-sm text-slate-700 bg-amber-50 p-3 rounded-xl border border-amber-100">
                  <span className="font-medium text-amber-800">Other Aid: </span> 
                  {app.other_aid}
                </div>
              )}
            </div>

            {app.motivation && (
              <div className="pt-6 border-t border-slate-100">
                <h3 className="text-sm font-semibold text-slate-900 mb-2 flex items-center gap-2 uppercase tracking-wide">
                  <FileText className="h-4 w-4 text-slate-400" /> Student's Motivation
                </h3>
                <div className="text-sm text-slate-700 whitespace-pre-line leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-100">
                  "{app.motivation}"
                </div>
              </div>
            )}
          </div>

          {/* Documents Gallery */}
          <div className="card p-6">
            <h3 className="text-sm font-semibold text-slate-900 mb-1 flex items-center gap-2 uppercase tracking-wide">
              <FileImage className="h-4 w-4 text-slate-400" /> Uploaded Documents
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Click any document to inspect it at full size.
            </p>

            {docs.length === 0 ? (
              <div className="rounded-xl bg-slate-50 text-slate-500 text-sm px-4 py-6 text-center border border-slate-200 border-dashed">
                No documents were uploaded with this application.
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-4">
                {docs.map((d) => {
                  const doc = d.document;
                  if (!doc) return null;
                  const url = `${API_ORIGIN}/student/documents/${doc.id}/view`;
                  const isImage = (doc.mime || "").startsWith("image/");
                  const isPdf = (doc.mime || "") === "application/pdf";

                  return (
                    <div
                      key={d.id}
                      className="rounded-xl border border-slate-200 overflow-hidden bg-white hover:shadow-md transition group"
                    >
                      <div className="px-3 py-2 border-b border-slate-100 flex items-center justify-between gap-2 bg-slate-50">
                        <div className="text-xs font-semibold text-slate-700 truncate">
                          {d.doc_kind}
                        </div>
                        <a
                          href={url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-slate-400 hover:text-brand-700 transition"
                          title="Open in new tab"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </div>

                      {isImage ? (
                        <button
                          type="button"
                          onClick={() => setLightbox({ url, title: d.doc_kind })}
                          className="block w-full h-40 bg-slate-100 cursor-zoom-in overflow-hidden"
                        >
                          <img
                            src={url}
                            alt={d.doc_kind}
                            className="w-full h-full object-cover group-hover:scale-105 transition"
                            loading="lazy"
                          />
                        </button>
                      ) : (
                        <a
                          href={url}
                          target="_blank"
                          rel="noreferrer"
                          className="block w-full h-40 bg-slate-50 hover:bg-slate-100 grid place-items-center transition"
                        >
                          <div className="text-center text-slate-500">
                            <FileText className="h-10 w-10 mx-auto mb-2" />
                            <div className="text-xs font-medium">
                              {isPdf ? "PDF document" : "Document"}
                            </div>
                          </div>
                        </a>
                      )}

                      <div className="px-3 py-2 text-[11px] text-slate-500 truncate">
                        {doc.original_name}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Decision Panel */}
        <div className="lg:col-span-1 space-y-6 sticky top-6">
          <div className="card p-6 border-2 border-brand-100 shadow-sm">
            <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-brand-600" /> Review Decision
            </h3>

            {showActions ? (
              <div className="space-y-4">
                <div>
                  <label className="label">Feedback / Reason (optional)</label>
                  <textarea
                    className="input min-h-[120px] text-sm"
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    placeholder="Provide a reason for your decision. This will be visible to the student..."
                  />
                </div>

                <div className="pt-2 space-y-2">
                  <button
                    onClick={() => decide("Approved")}
                    disabled={saving}
                    className="btn-primary w-full py-3 bg-green-600 hover:bg-green-700 shadow-green-200 shadow-lg"
                  >
                    <CheckCircle2 className="h-5 w-5" />
                    {saving ? "Processing…" : "Approve Application"}
                  </button>
                  <button
                    onClick={() => decide("Rejected")}
                    disabled={saving}
                    className="btn-danger w-full py-3"
                  >
                    <XCircle className="h-5 w-5" />
                    {saving ? "Processing…" : "Reject Application"}
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className={`p-4 rounded-xl border text-center ${
                  app.status === "Approved" ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"
                }`}>
                  {app.status === "Approved" ? (
                    <CheckCircle2 className="h-10 w-10 text-green-600 mx-auto mb-2" />
                  ) : (
                    <XCircle className="h-10 w-10 text-red-600 mx-auto mb-2" />
                  )}
                  <div className={`font-bold ${app.status === "Approved" ? "text-green-800" : "text-red-800"}`}>
                    Application {app.status}
                  </div>
                </div>

                {app.admin_feedback && (
                  <div>
                    <div className="text-xs text-slate-500 mb-1 font-medium">Admin Feedback</div>
                    <div className="text-sm text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-100">
                      {app.admin_feedback}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Lightbox */}
      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 bg-slate-900/90 grid place-items-center p-4 cursor-zoom-out backdrop-blur-sm"
        >
          <button
            onClick={() => setLightbox(null)}
            className="absolute top-4 right-4 p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={lightbox.url}
            alt={lightbox.title}
            className="max-h-[85vh] max-w-[90vw] w-auto rounded-lg shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/90 text-sm font-medium bg-black/50 px-4 py-2 rounded-full backdrop-blur-md">
            {lightbox.title}
          </div>
        </div>
      )}
    </div>
  );
}