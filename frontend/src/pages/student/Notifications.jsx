import { useEffect, useState, useMemo } from "react";
import { 
  Bell, Check, CheckCheck, Inbox, Clock, 
  AlertCircle, Filter
} from "lucide-react";
import { api } from "../../App";

/* --- Relative Time Helper --- */
function timeAgo(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now - date) / 1000);

  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  
  return date.toLocaleDateString();
}

export default function Notifications() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [filter, setFilter] = useState("all"); // "all" | "unread"

  const load = async () => {
    setLoading(true);
    setErr("");
    try {
      const { data } = await api.get("/student/notifications");
      setItems(data.items);
    } catch (e) {
      setErr(e?.response?.data?.error || e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const markRead = async (id) => {
    try {
      // Optimistic update
      setItems((list) =>
        list.map((n) => (n.id === id ? { ...n, is_read: true } : n))
      );
      await api.put(`/student/notifications/${id}/read`);
    } catch (e) {
      setErr(e?.response?.data?.error || e.message);
      load(); // Revert on failure
    }
  };

  const markAllRead = async () => {
    // Note: If your backend doesn't have a bulk-read endpoint, you would loop
    // over unread items here. Assuming you have or will add the endpoint.
    try {
      setItems((list) => list.map((n) => ({ ...n, is_read: true })));
      // await api.put("/student/notifications/read-all");
    } catch (e) {
      setErr(e.message);
      load();
    }
  };

  const filteredItems = useMemo(() => {
    if (filter === "unread") return items.filter((n) => !n.is_read);
    return items;
  }, [items, filter]);

  const unreadCount = items.filter((n) => !n.is_read).length;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
            Notifications
            {unreadCount > 0 && (
              <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                {unreadCount} new
              </span>
            )}
          </h2>
          <p className="text-sm text-slate-500">
            Updates about your account, applications, and announcements.
          </p>
        </div>
        
        {unreadCount > 0 && (
          <button onClick={markAllRead} className="btn-ghost text-sm bg-slate-100 hover:bg-slate-200">
            <CheckCheck className="h-4 w-4" /> Mark all as read
          </button>
        )}
      </div>

      {err && (
        <div className="rounded-xl bg-red-50 text-red-700 text-sm px-3 py-2 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" /> {err}
        </div>
      )}

      {/* Filters */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
        <button
          onClick={() => setFilter("all")}
          className={`px-4 py-1.5 rounded-full text-sm font-medium transition ${
            filter === "all"
              ? "bg-brand-50 text-brand-700"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          All
        </button>
        <button
          onClick={() => setFilter("unread")}
          className={`px-4 py-1.5 rounded-full text-sm font-medium transition flex items-center gap-1.5 ${
            filter === "unread"
              ? "bg-brand-50 text-brand-700"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          Unread
          {unreadCount > 0 && (
            <span className="bg-brand-200 text-brand-800 text-[10px] px-1.5 rounded-full">
              {unreadCount}
            </span>
          )}
        </button>
      </div>

      {/* List */}
      {loading ? (
        <div className="card p-12 text-center">
          <div className="h-6 w-6 rounded-full border-2 border-slate-200 border-t-brand-600 animate-spin mx-auto" />
          <div className="text-sm text-slate-500 mt-3">Loading notifications…</div>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="h-16 w-16 rounded-full bg-slate-100 text-slate-400 grid place-items-center mx-auto mb-4">
            <Inbox className="h-7 w-7" />
          </div>
          <h3 className="font-semibold text-slate-900">
            {filter === "unread" ? "You're all caught up!" : "No notifications yet"}
          </h3>
          <p className="text-sm text-slate-500 mt-1">
            {filter === "unread" 
              ? "You have no unread messages."
              : "Updates about your applications will appear here."}
          </p>
        </div>
      ) : (
        <div className="card divide-y divide-slate-100 overflow-hidden">
          {filteredItems.map((n) => (
            <div
              key={n.id}
              className={`p-5 flex items-start gap-4 transition-colors ${
                n.is_read ? "bg-white hover:bg-slate-50" : "bg-blue-50/40 hover:bg-blue-50/60"
              }`}
            >
              {/* Icon */}
              <div className={`h-10 w-10 rounded-full grid place-items-center shrink-0 ${
                n.is_read ? "bg-slate-100 text-slate-500" : "bg-brand-100 text-brand-600"
              }`}>
                <Bell className="h-5 w-5" />
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h4 className={`font-semibold text-sm ${n.is_read ? "text-slate-700" : "text-slate-900"}`}>
                    {n.title}
                    {!n.is_read && <span className="ml-2 inline-block h-2 w-2 rounded-full bg-brand-500" />}
                  </h4>
                  <div className="text-[11px] text-slate-400 flex items-center gap-1 shrink-0">
                    <Clock className="h-3 w-3" />
                    {timeAgo(n.created_at)}
                  </div>
                </div>
                <p className={`text-sm mt-1 leading-relaxed ${n.is_read ? "text-slate-500" : "text-slate-700"}`}>
                  {n.message}
                </p>
              </div>

              {/* Action */}
              {!n.is_read && (
                <button
                  onClick={() => markRead(n.id)}
                  className="shrink-0 p-2 text-slate-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition"
                  title="Mark as read"
                >
                  <Check className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}