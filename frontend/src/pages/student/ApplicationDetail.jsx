import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft, CheckCircle2, Clock, XCircle, FileText, AlertCircle,
  MapPin, Calendar, Wallet, ExternalLink, X, Download
} from "lucide-react";
import { api } from "../../App";

const API_ORIGIN = "http://localhost:5000/api";

/* --- Status Config --- */
const STATUS_MAP = {
  "Submitted": { 
    badge: "bg-blue-50 text-blue-700 border-blue-200", 
    icon: Clock, 
    title: "Application Submitted",
    desc: "Your application has been received and is waiting for review."
  },
  "Under Review": { 
    badge: "bg-amber-50 text-amber-700 border-amber-200", 
    icon: Clock, 
    title: "Under Review",
    desc: "The bursary committee is currently reviewing your application."
  },
  "Additional Information Required": { 
    badge: "bg-orange-50 text-orange-700 border-orange-200", 
    icon: AlertCircle, 
    title: "Action Required",
    desc: "The admin needs more information. Please check the feedback below."
  },
  "Approved": { 
    badge: "bg-green-50 text-green-700 border-green-200", 
    icon: CheckCircle2, 
    title: "Application Approved",
    desc: "Congratulations! Your application was successful."
  },
  "Rejected": { 
    badge: "bg-red-50 text-red-700 border-red-200", 
    icon: XCircle, 
    title: "Application Rejected",
    desc: "Unfortunately, your application was not successful this time."
  },
};

export default function ApplicationDetail() {
  const { id } = useParams();
  const [app, setApp] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [lightbox, setLightbox] = useState(null);

  useEffect(() => {
    Promise.all([
      api.get(`/student/applications/${id}`),
      api.get(`/student/applications/${id}/history`),
    ]).then(([a, h]) => {
      setApp(a.data.application);
      setHistory(h.data.history);
    }).catch((e) => setErr(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="card p-12 text-center max-w-4xl mx-auto">
        <div className="h-6 w-6 rounded-full border-2 border-slate-200 border-t-brand-600 animate-spin mx-auto" />
        <div className="text-sm text-slate-500 mt-3">Loading application details…</div>
      </div>
    );
  }
  
  if (err) return <div className="rounded-xl bg-red-50 text-red-700 text-sm px-3 py-2 max-w-4xl mx-auto">{err}</div>;
  if (!app) return null;

  const statusInfo = STATUS_MAP[app.status] || STATUS_MAP["Submitted"];
  const StatusIcon = statusInfo.icon;
  const docs = app.documents || [];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link to="/student/applications" className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 font-medium">
        <ArrowLeft className="h-4 w-4" /> Back to applications
      </Link>

      {/* --- Status Banner --- */}
      <div className={`rounded-2xl border p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4 ${statusInfo.badge}`}>
        <div className="h-12 w-12 rounded-full bg-white/60 grid place-items-center shrink-0">
          <StatusIcon className="h-6 w-6" />
        </div>
        <div className="flex-1">
          <h1 className="text-xl font-bold">{statusInfo.title}</h1>
          <p className="text-sm opacity-90 mt-0.5">{statusInfo.desc}</p>
        </div>
        <div className="text-sm font-mono bg-white/60 px-3 py-1.5 rounded-lg border border-black/5">
          {app.ref}
        </div>
      </div>

      {/* --- Admin Feedback Alert (if any) --- */}
      {app.admin_feedback && (
        <div className="rounded-xl bg-amber-50 text-amber-900 border border-amber-200 p-5 flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <div className="font-semibold mb-1">Administrator Feedback</div>
            <p className="text-sm whitespace-pre-line">{app.admin_feedback}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
        {/* Left Column: Details & Motivation */}
        <div className="md:col-span-2 space-y-6">
          <div className="card p-6">
            <div className="flex items-center justify-between gap-3 flex-wrap mb-4">
              <h2 className="text-xl font-bold text-slate-900">{app.bursary_name}</h2>
            </div>

            <div className="grid sm:grid-cols-2 gap-y-4 gap-x-6 text-sm mb-6 pb-6 border-b border-slate-100">
              <div>
                <div className="text-xs text-slate-500 mb-1">Submitted On</div>
                <div className="font-medium text-slate-900 flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  {new Date(app.submitted_at).toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500 mb-1">Last Updated</div>
                <div className="font-medium text-slate-900 flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-slate-400" />
                  {new Date(app.updated_at).toLocaleString()}
                </div>
              </div>
            </div>

            <h3 className="text-sm font-semibold text-slate-900 mb-3">Financial Details</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">Amount Requested</div>
                <div className="font-bold text-slate-900 text-lg">KES {Number(app.amount_requested || 0).toLocaleString()}</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">Annual Fees</div>
                <div className="font-medium text-slate-900">KES {Number(app.annual_fees || 0).toLocaleString()}</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">Outstanding Balance</div>
                <div className="font-medium text-slate-900">KES {Number(app.outstanding_balance || 0).toLocaleString()}</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">Household Income</div>
                <div className="font-medium text-slate-900">KES {Number(app.household_income || 0).toLocaleString()}</div>
              </div>
            </div>
          </div>

          {/* Documents Section */}
          {docs.length > 0 && (
            <div className="card p-6">
              <h3 className="text-sm font-semibold text-slate-900 mb-4 flex items-center gap-2">
                <FileText className="h-4 w-4 text-slate-400" /> Submitted Documents
              </h3>
              <div className="grid sm:grid-cols-2 gap-3">
                {docs.map((d) => {
                  const doc = d.document;
                  if (!doc) return null;
                  const url = `${API_ORIGIN}/student/documents/${doc.id}/download`;
                  const isImage = (doc.mime || "").startsWith("image/");
                  
                  return (
                    <div key={d.id} className="rounded-xl border border-slate-200 p-3 flex items-center gap-3 bg-white hover:shadow-sm transition">
                      {isImage ? (
                        <button onClick={() => setLightbox({ url, title: d.doc_kind })} className="shrink-0 cursor-zoom-in">
                          <img src={url} alt={doc.original_name} className="h-12 w-12 rounded object-cover border border-slate-200" />
                        </button>
                      ) : (
                        <div className="h-12 w-12 rounded bg-slate-100 text-slate-500 grid place-items-center shrink-0 border border-slate-200">
                          <FileText className="h-5 w-5" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold text-slate-900 truncate">{d.doc_kind}</div>
                        <div className="text-[11px] text-slate-500 truncate">{doc.original_name}</div>
                      </div>
                      <a href={url} target="_blank" rel="noreferrer" className="p-2 text-slate-400 hover:text-brand-600 rounded-lg hover:bg-slate-50 transition">
                        <Download className="h-4 w-4" />
                      </a>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {app.motivation && (
            <div className="card p-6">
              <h3 className="text-sm font-semibold text-slate-900 mb-3">Your Motivation Statement</h3>
              <div className="text-sm text-slate-700 whitespace-pre-line leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-100">
                "{app.motivation}"
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Timeline */}
        <div className="md:col-span-1">
          <div className="card p-6 sticky top-6">
            <h3 className="text-sm font-semibold text-slate-900 mb-6">Application Timeline</h3>
            <ol className="relative border-l-2 border-slate-100 ml-3 space-y-6">
              {history.map((h, i) => {
                const isLatest = i === 0; // Assuming history is ordered newest first, adjust if needed
                const hStatus = STATUS_MAP[h.new_status] || { icon: Circle };
                const HIcon = hStatus.icon;
                
                return (
                  <li key={h.id} className="ml-6">
                    <span className={`absolute -left-[17px] flex items-center justify-center w-8 h-8 rounded-full border-4 border-white ${isLatest ? 'bg-slate-100' : 'bg-slate-50'}`}>
                      <HIcon className={`h-4 w-4 ${isLatest ? 'text-slate-700' : 'text-slate-400'}`} />
                    </span>
                    <div className="text-sm font-semibold text-slate-900">
                      {h.new_status}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {new Date(h.created_at).toLocaleString()}
                    </div>
                    {h.reason && (
                      <div className="text-xs text-slate-600 mt-2 p-2 bg-slate-50 rounded-lg border border-slate-100">
                        {h.reason}
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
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