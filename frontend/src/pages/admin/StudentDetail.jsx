import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft, FileText, ExternalLink, X, Mail, Phone,
  GraduationCap, ClipboardList, FolderOpen, User as UserIcon,
  ToggleLeft, ToggleRight, Award, Sparkles, Trophy, Calendar,
  Building2, Hash, CheckCircle2, AlertCircle,
} from "lucide-react";
import { api, assetUrl } from "../../App";

const STATUS_BADGE = {
  Approved: "badge-green",
  Rejected: "badge-red",
  Submitted: "badge-blue",
  "Under Review": "badge-yellow",
  "Additional Information Required": "badge-yellow",
};

function Avatar({ name, src, size = "lg" }) {
  const [imgError, setImgError] = useState(false);
  useEffect(() => {
    setImgError(false);
  }, [src]);

  const initials = (name || "?")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const sizes = { lg: "h-16 w-16 text-xl", sm: "h-9 w-9 text-xs" };

  return (
    <div
      className={`${sizes[size]} rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white grid place-items-center font-bold shrink-0 shadow-sm overflow-hidden`}
    >
      {src && !imgError ? (
        <img
          src={src}
          alt={name}
          className="h-full w-full object-cover"
          onError={() => setImgError(true)}
        />
      ) : (
        initials
      )}
    </div>
  );
}

function KV({ label, value }) {
  return (
    <div className="flex flex-col sm:flex-row sm:justify-between gap-1 py-2.5 border-b border-slate-100 last:border-0">
      <span className="text-sm text-slate-500">{label}</span>
      <span className="text-sm text-slate-900 font-medium text-right">
        {value ?? "—"}
      </span>
    </div>
  );
}

function Empty({ icon: Icon, title, sub }) {
  return (
    <div className="text-center py-10">
      <div className="h-12 w-12 rounded-full bg-slate-100 text-slate-400 grid place-items-center mx-auto mb-3">
        {Icon ? <Icon className="h-5 w-5" /> : <FolderOpen className="h-5 w-5" />}
      </div>
      <div className="text-sm font-medium text-slate-900">{title || "No data"}</div>
      {sub && <div className="text-xs text-slate-500 mt-1">{sub}</div>}
    </div>
  );
}

function Tabs({ active, onChange, tabs }) {
  return (
    <div className="border-b border-slate-200">
      <div className="flex gap-1 overflow-x-auto -mb-px">
        {tabs.map((t) => {
          const isActive = active === t.key;
          return (
            <button
              key={t.key}
              onClick={() => onChange(t.key)}
              className={[
                "px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition flex items-center gap-2",
                isActive
                  ? "border-brand-600 text-brand-700"
                  : "border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300",
              ].join(" ")}
            >
              {t.icon && <t.icon className="h-4 w-4" />}
              {t.label}
              {t.count != null && (
                <span
                  className={[
                    "min-w-[20px] h-5 px-1.5 rounded-full text-[10px] font-semibold grid place-items-center",
                    isActive ? "bg-brand-100 text-brand-700" : "bg-slate-100 text-slate-600",
                  ].join(" ")}
                >
                  {t.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const isImageMime = (mime) => /^image\/(jpe?g|png|webp|gif|bmp)$/i.test(mime || "");
const isPdfMime = (mime) => /^application\/pdf$/i.test(mime || "");

export default function StudentDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [lightbox, setLightbox] = useState(null);
  const [tab, setTab] = useState("overview");

  const load = async () => {
    try {
      const { data } = await api.get(`/admin/students/${id}`);
      setData(data);
    } catch (e) {
      setErr(e?.response?.data?.error || e.message);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const toggleActive = async () => {
    setBusy(true);
    try {
      await api.put(`/admin/students/${id}/status`, {
        is_active: !data.user.is_active,
      });
      await load();
    } catch (e) {
      setErr(e?.response?.data?.error || e.message);
    } finally {
      setBusy(false);
    }
  };

  if (err && !data)
    return (
      <div className="rounded-xl bg-red-50 text-red-700 text-sm px-3 py-2">
        {err}
      </div>
    );
  if (!data) {
    return (
      <div className="card p-8 text-center max-w-5xl mx-auto">
        <div className="h-6 w-6 rounded-full border-2 border-slate-200 border-t-brand-600 animate-spin mx-auto" />
        <div className="text-sm text-slate-500 mt-3">
          Loading student profile…
        </div>
      </div>
    );
  }

  const {
    user,
    student,
    educations = [],
    qualifications = [],
    skills = [],
    achievements = [],
    documents = [],
    applications = [],
  } = data;

  const hasBiodata = !!(student?.dob && student?.county);
  const completionScore =
    (hasBiodata ? 20 : 0) +
    (educations.length > 0 ? 20 : 0) +
    (qualifications.length > 0 ? 20 : 0) +
    (skills.length > 0 || achievements.length > 0 ? 20 : 0) +
    (documents.length > 0 ? 20 : 0);

  const tabs = [
    { key: "overview", label: "Overview", icon: UserIcon },
    { key: "education", label: "Education", icon: GraduationCap, count: educations.length },
    { key: "qualifications", label: "Qualifications", icon: Award, count: qualifications.length },
    { key: "skills", label: "Skills", icon: Sparkles, count: skills.length + achievements.length },
    { key: "applications", label: "Applications", icon: ClipboardList, count: applications.length },
    { key: "documents", label: "Documents", icon: FolderOpen, count: documents.length },
  ];

  const photoSrc = student?.photo_url
    ? assetUrl(student.photo_url)
    : null;

  return (
    <div className="max-w-5xl space-y-6">
      <Link
        to="/admin/students"
        className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" /> Back to students
      </Link>

      <div className="card p-6">
        <div className="flex flex-col sm:flex-row sm:items-start gap-5">
          <Avatar name={user.full_name} src={photoSrc} />

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div>
                <h1 className="text-xl font-bold text-slate-900">
                  {user.full_name}
                </h1>
                <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5 text-slate-400" />
                    {user.email}
                  </span>
                  {user.phone && (
                    <span className="inline-flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 text-slate-400" />
                      {user.phone}
                    </span>
                  )}
                </div>
                <div className="mt-2 flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-xs text-slate-600 px-2 py-0.5 rounded bg-slate-100">
                    {user.student_ref}
                  </span>
                  <span className="badge-blue">{user.education_level}</span>
                  {user.is_active ? (
                    <span className="badge-green">Active</span>
                  ) : (
                    <span className="badge-red">Inactive</span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="hidden sm:flex flex-col items-end">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
                    {completionScore === 100 ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-green-500" />
                    ) : (
                      <AlertCircle className="h-3.5 w-3.5 text-amber-500" />
                    )}
                    Profile {completionScore}%
                  </div>
                  <div className="w-24 h-1.5 rounded-full bg-slate-100 mt-1 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        completionScore === 100 ? "bg-green-500" : "bg-brand-500"
                      }`}
                      style={{ width: `${completionScore}%` }}
                    />
                  </div>
                </div>

                <button
                  onClick={toggleActive}
                  disabled={busy}
                  className={[
                    "inline-flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition",
                    user.is_active
                      ? "bg-red-50 text-red-700 hover:bg-red-100"
                      : "bg-green-50 text-green-700 hover:bg-green-100",
                  ].join(" ")}
                >
                  {user.is_active ? (
                    <ToggleRight className="h-4 w-4" />
                  ) : (
                    <ToggleLeft className="h-4 w-4" />
                  )}
                  {busy ? "Saving…" : user.is_active ? "Deactivate" : "Activate"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Tabs active={tab} onChange={setTab} tabs={tabs} />

      {tab === "overview" && (
        <div className="card p-5">
          <h2 className="font-semibold text-slate-900 mb-2">Biodata</h2>
          {student ? (
            <div>
              <KV label="Date of birth" value={student.dob} />
              <KV label="Gender" value={student.gender} />
              <KV label="National ID" value={student.id_number} />
              <KV label="Birth certificate no." value={student.birth_cert_no} />
              <KV label="County" value={student.county} />
              <KV label="Sub-county" value={student.sub_county} />
              <KV label="Ward" value={student.ward} />
              <KV label="Village" value={student.village} />
              <KV label="Address" value={student.address} />
              <KV label="Alternative phone" value={student.alt_phone} />
            </div>
          ) : (
            <Empty
              icon={UserIcon}
              title="No biodata"
              sub="Student hasn't filled biodata yet."
            />
          )}
        </div>
      )}

      {tab === "education" && (
        <div className="card p-5">
          {educations.length === 0 ? (
            <Empty
              icon={GraduationCap}
              title="No education records"
              sub="Student hasn't added any."
            />
          ) : (
            <ul className="divide-y divide-slate-100">
              {educations.map((e) => (
                <li key={e.id} className="py-3 flex items-start gap-3">
                  <div className="h-10 w-10 rounded-xl bg-purple-50 text-purple-600 grid place-items-center shrink-0">
                    <GraduationCap className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-slate-900">
                      {e.institution}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {e.level} · {e.start_year || "?"}–{e.end_year || "present"} ·{" "}
                      {e.status}
                    </div>
                    {e.course && (
                      <div className="text-xs text-slate-600 mt-1">
                        Course: {e.course}
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {tab === "qualifications" && (
        <div className="card p-5">
          {qualifications.length === 0 ? (
            <Empty
              icon={Award}
              title="No qualifications"
              sub="Student hasn't added any certificates or diplomas."
            />
          ) : (
            <div className="grid sm:grid-cols-2 gap-3">
              {qualifications.map((q) => (
                <div
                  key={q.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/50"
                >
                  <div className="flex items-start gap-3">
                    <div className="h-10 w-10 rounded-lg bg-amber-50 text-amber-600 grid place-items-center shrink-0">
                      <Award className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="font-medium text-slate-900">{q.name}</div>
                      <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-500">
                        {q.institution && (
                          <span className="inline-flex items-center gap-1">
                            <Building2 className="h-3 w-3" /> {q.institution}
                          </span>
                        )}
                        {q.year && (
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="h-3 w-3" /> {q.year}
                          </span>
                        )}
                        {q.cert_number && (
                          <span className="inline-flex items-center gap-1">
                            <Hash className="h-3 w-3" /> {q.cert_number}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "skills" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="card p-5">
            <h2 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-pink-500" /> Skills ({skills.length})
            </h2>
            {skills.length === 0 ? (
              <Empty icon={Sparkles} title="No skills" sub="No skills recorded." />
            ) : (
              <div className="flex flex-wrap gap-2">
                {skills.map((s) => (
                  <span
                    key={s.id}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm bg-pink-50 text-pink-700 border border-pink-200"
                  >
                    {s.name}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="card p-5">
            <h2 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
              <Trophy className="h-4 w-4 text-amber-500" /> Achievements (
              {achievements.length})
            </h2>
            {achievements.length === 0 ? (
              <Empty
                icon={Trophy}
                title="No achievements"
                sub="No achievements recorded."
              />
            ) : (
              <ul className="space-y-3">
                {achievements.map((a) => (
                  <li
                    key={a.id}
                    className="p-3 rounded-xl border border-slate-100 bg-slate-50"
                  >
                    <div className="font-medium text-slate-900 text-sm">
                      {a.title}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {a.category} {a.organization && `· ${a.organization}`}{" "}
                      {a.when && `· ${a.when}`}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {tab === "applications" && (
        <div className="card p-5">
          {applications.length === 0 ? (
            <Empty
              icon={ClipboardList}
              title="No applications"
              sub="Student hasn't applied to any bursary yet."
            />
          ) : (
            <ul className="divide-y divide-slate-100">
              {applications.map((a) => (
                <li
                  key={a.id}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="font-medium text-slate-900 truncate">
                      {a.bursary_name}
                    </div>
                    <div className="text-xs text-slate-500 font-mono flex items-center gap-2 mt-0.5">
                      <span>{a.ref}</span>
                      <span
                        className={`inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-medium ${
                          STATUS_BADGE[a.status] || "badge-gray"
                        }`}
                      >
                        {a.status}
                      </span>
                    </div>
                  </div>
                  <Link
                    to={`/admin/applications/${a.id}`}
                    className="inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:text-brand-700 px-2 py-1 rounded-lg hover:bg-brand-50 transition shrink-0"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Review
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {tab === "documents" && (
        <div className="card p-5">
          {documents.length === 0 ? (
            <Empty
              icon={FolderOpen}
              title="No documents"
              sub="Student hasn't uploaded any files."
            />
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {documents.map((d) => {
                const url = d.url && d.url.startsWith("http")
                    ? d.url
                    : assetUrl(`student/documents/${d.id}/view`);
                const isImg = isImageMime(d.mime);
                const isPdf = isPdfMime(d.mime);

                return (
                  <div
                    key={d.id}
                    className="rounded-xl border border-slate-200 overflow-hidden bg-white hover:shadow-md transition group"
                  >
                    <div className="px-3 py-2 border-b border-slate-100 flex items-center justify-between gap-2 bg-slate-50">
                      <div className="text-xs font-semibold text-slate-700 truncate">
                        {d.kind}
                      </div>
                      <a
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-slate-400 hover:text-brand-700 transition"
                        title="Open"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>

                    {isImg ? (
                      <button
                        type="button"
                        onClick={() => setLightbox({ url, title: d.kind })}
                        className="block w-full h-40 bg-slate-100 cursor-zoom-in overflow-hidden"
                      >
                        <img
                          src={url}
                          alt={d.kind}
                          className="w-full h-full object-contain group-hover:scale-105 transition"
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
                          <FileText className="h-9 w-9 mx-auto mb-2" />
                          <div className="text-xs font-medium">
                            {isPdf ? "PDF document" : "Document"}
                          </div>
                        </div>
                      </a>
                    )}

                    <div className="px-3 py-2 text-[11px] text-slate-500 truncate">
                      {d.original_name}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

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
            alt={lightbox.title}
            className="max-h-[85vh] max-w-[90vw] w-auto rounded-lg shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/80 text-xs">
            {lightbox.title}
          </div>
        </div>
      )}
    </div>
  );
}