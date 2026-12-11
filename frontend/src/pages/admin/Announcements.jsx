import { useState } from "react";
import { Megaphone, Send, Bell, CheckCircle2, AlertCircle, Info } from "lucide-react";
import { api } from "../../App";

export default function Announcements() {
  const [form, setForm] = useState({ title: "", body: "" });
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const onChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setToast(null);
    setSaving(true);
    try {
      await api.post("/admin/announcements", form);
      setForm({ title: "", body: "" });
      setToast({ 
        type: "success", 
        text: "Announcement successfully broadcasted to all active students." 
      });
    } catch (err) {
      setToast({ type: "error", text: err?.response?.data?.error || err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-5xl space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
          <Megaphone className="h-5 w-5 text-brand-600" /> Announcements
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Broadcast a message to all active students. It will appear in their notifications feed.
        </p>
      </div>

      {toast && (
        <div
          className={`rounded-xl text-sm px-4 py-3 flex items-center gap-2 border ${
            toast.type === "success"
              ? "bg-green-50 text-green-800 border-green-200"
              : "bg-red-50 text-red-700 border-red-200"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          {toast.text}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Left Column: Form */}
        <form onSubmit={submit} className="lg:col-span-2 card p-6 space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100 mb-2">
            <div className="h-8 w-8 rounded-lg bg-brand-50 text-brand-600 grid place-items-center">
              <Send className="h-4 w-4" />
            </div>
            <h3 className="font-semibold text-slate-900">Compose Message</h3>
          </div>

          <div>
            <label className="label flex justify-between">
              <span>Subject / Title <span className="text-red-500">*</span></span>
              <span className="text-xs text-slate-400 font-normal">
                {form.title.length}/100
              </span>
            </label>
            <input
              name="title"
              className="input"
              value={form.title}
              onChange={onChange}
              maxLength={100}
              required
              placeholder="e.g. Important Update: Bursary Deadline Extended"
            />
          </div>

          <div>
            <label className="label flex justify-between">
              <span>Message Body <span className="text-red-500">*</span></span>
              <span className="text-xs text-slate-400 font-normal">
                {form.body.length}/1000
              </span>
            </label>
            <textarea
              name="body"
              className="input min-h-[200px] resize-none"
              value={form.body}
              onChange={onChange}
              maxLength={1000}
              required
              placeholder="Type your announcement here. Be clear and concise..."
            />
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <div className="text-xs text-slate-500 flex items-center gap-1.5">
              <Info className="h-3.5 w-3.5" />
              Sends an instant in-app notification.
            </div>
            <button type="submit" className="btn-primary" disabled={saving || !form.title || !form.body}>
              <Send className="h-4 w-4" /> 
              {saving ? "Broadcasting…" : "Broadcast Now"}
            </button>
          </div>
        </form>

        {/* Right Column: Live Preview */}
        <div className="lg:col-span-1 space-y-4 sticky top-6">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 px-1">
            Student View (Preview)
          </div>
          
          {/* Notification Card Mockup */}
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="bg-slate-50 px-4 py-2 border-b border-slate-100 flex items-center gap-2">
              <Bell className="h-4 w-4 text-brand-600" />
              <span className="text-xs font-semibold text-slate-700">New Notification</span>
              <span className="ml-auto h-2 w-2 rounded-full bg-red-500" />
            </div>
            
            <div className="p-4">
              <h4 className={`font-semibold text-sm ${form.title ? "text-slate-900" : "text-slate-400 italic"}`}>
                {form.title || "No subject provided"}
              </h4>
              <p className={`text-sm mt-1.5 ${form.body ? "text-slate-700 whitespace-pre-line" : "text-slate-400 italic"}`}>
                {form.body || "Your message body will appear here..."}
              </p>
              
              <div className="mt-4 pt-3 border-t border-slate-100 flex justify-between items-center text-[10px] text-slate-400">
                <span>Just now</span>
                <span className="text-brand-600 font-medium">View Details →</span>
              </div>
            </div>
          </div>

          {/* Tips */}
          <div className="card p-4 bg-blue-50/50 border-blue-100">
            <h4 className="text-xs font-semibold text-blue-900 mb-2 flex items-center gap-1.5">
              <Info className="h-3.5 w-3.5" /> Best Practices
            </h4>
            <ul className="text-xs text-blue-800 space-y-1.5 list-disc pl-4 marker:text-blue-300">
              <li>Keep titles clear and actionable.</li>
              <li>Include deadlines or links if necessary.</li>
              <li>Avoid using ALL CAPS.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}