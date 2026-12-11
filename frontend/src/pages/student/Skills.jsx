import { useEffect, useState } from "react";
import {
  Sparkles, Trophy, Plus, Trash2, X, AlertCircle,
  Code, Users, MessageCircle, Briefcase, Wrench, Target,
  GraduationCap, Award, Star, Heart, Rocket, Lightbulb,
  Calendar, Building2, Tag,
} from "lucide-react";
import { api } from "../../App";

/* ---------- Skill categories with icons + colors ---------- */
const SKILL_CATS = [
  { value: "", label: "— Category —", icon: Tag, color: "slate" },
  { value: "Computer skills", label: "Computer skills", icon: Code, color: "blue" },
  { value: "Programming", label: "Programming", icon: Code, color: "purple" },
  { value: "Communication", label: "Communication", icon: MessageCircle, color: "green" },
  { value: "Leadership", label: "Leadership", icon: Users, color: "amber" },
  { value: "Teamwork", label: "Teamwork", icon: Users, color: "pink" },
  { value: "Entrepreneurship", label: "Entrepreneurship", icon: Briefcase, color: "amber" },
  { value: "Technical", label: "Technical", icon: Wrench, color: "slate" },
  { value: "Other", label: "Other", icon: Tag, color: "slate" },
];

/* ---------- Achievement categories with icons ---------- */
const ACH_CATS = [
  { value: "", label: "— Category —", icon: Tag, color: "slate" },
  { value: "Academic award", label: "Academic award", icon: Award, color: "amber" },
  { value: "Scholarship", label: "Scholarship", icon: GraduationCap, color: "green" },
  { value: "Competition", label: "Competition", icon: Trophy, color: "purple" },
  { value: "Academic excellence", label: "Academic excellence", icon: Star, color: "amber" },
  { value: "Leadership", label: "Leadership", icon: Users, color: "blue" },
  { value: "Community service", label: "Community service", icon: Heart, color: "pink" },
  { value: "Volunteer work", label: "Volunteer work", icon: Heart, color: "pink" },
  { value: "Internship", label: "Internship", icon: Briefcase, color: "slate" },
  { value: "Project", label: "Project", icon: Rocket, color: "purple" },
  { value: "Innovation", label: "Innovation", icon: Lightbulb, color: "amber" },
  { value: "Entrepreneurship", label: "Entrepreneurship", icon: Briefcase, color: "green" },
];

const COLOR_MAP = {
  blue: { bg: "bg-blue-50", fg: "text-blue-600", border: "border-blue-200" },
  purple: { bg: "bg-purple-50", fg: "text-purple-600", border: "border-purple-200" },
  green: { bg: "bg-green-50", fg: "text-green-600", border: "border-green-200" },
  amber: { bg: "bg-amber-50", fg: "text-amber-600", border: "border-amber-200" },
  pink: { bg: "bg-pink-50", fg: "text-pink-600", border: "border-pink-200" },
  slate: { bg: "bg-slate-100", fg: "text-slate-600", border: "border-slate-200" },
};

function getSkillMeta(cat) {
  return SKILL_CATS.find((c) => c.value === cat) || SKILL_CATS[0];
}
function getAchMeta(cat) {
  return ACH_CATS.find((c) => c.value === cat) || ACH_CATS[0];
}

/* ---------- Skill pill ---------- */
function SkillPill({ skill, onDelete }) {
  const meta = getSkillMeta(skill.category);
  const Icon = meta.icon;
  const colors = COLOR_MAP[meta.color];

  return (
    <div
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border ${colors.bg} ${colors.fg} ${colors.border} text-sm font-medium group`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" />
      <span>{skill.name}</span>
      {skill.category && (
        <span className="text-[10px] opacity-60 font-normal">
          {skill.category}
        </span>
      )}
      <button
        onClick={() => onDelete(skill)}
        className="ml-0.5 p-0.5 rounded-full hover:bg-white/60 transition"
        title="Remove"
      >
        <X className="h-3 w-3" />
      </button>
    </div>
  );
}

/* ---------- Achievement card ---------- */
function AchievementCard({ item, onDelete }) {
  const meta = getAchMeta(item.category);
  const Icon = meta.icon;
  const colors = COLOR_MAP[meta.color];

  return (
    <div className="card p-4 group hover:shadow-md transition relative overflow-hidden">
      <div
        className={`absolute top-0 left-0 right-0 h-0.5 ${colors.bg}`}
        style={{ background: colors.fg.replace("text-", "bg-") }}
      />

      <div className="flex items-start gap-3">
        <div
          className={`h-10 w-10 rounded-xl grid place-items-center shrink-0 ${colors.bg} ${colors.fg}`}
        >
          <Icon className="h-5 w-5" />
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-slate-900 text-sm leading-snug">
            {item.title}
          </h3>

          {item.category && (
            <div className="mt-1">
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium ${colors.bg} ${colors.fg} border ${colors.border}`}
              >
                {item.category}
              </span>
            </div>
          )}

          <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2 text-[11px] text-slate-500">
            {item.organization && (
              <span className="inline-flex items-center gap-1">
                <Building2 className="h-3 w-3" />
                {item.organization}
              </span>
            )}
            {item.when && (
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {item.when}
              </span>
            )}
          </div>

          {item.description && (
            <p className="text-xs text-slate-600 mt-2 line-clamp-3">
              {item.description}
            </p>
          )}
        </div>

        <button
          onClick={() => onDelete(item)}
          className="p-2 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 transition opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
          title="Delete"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

/* ---------- Main page ---------- */
export default function Skills() {
  const [skills, setSkills] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [skillForm, setSkillForm] = useState({ name: "", category: "" });
  const [achForm, setAchForm] = useState({
    title: "",
    category: "",
    organization: "",
    when: "",
    description: "",
  });
  const [err, setErr] = useState("");
  const [confirmDel, setConfirmDel] = useState(null); // { type: "skill" | "ach", item }

  const load = async () => {
    try {
      const [s, a] = await Promise.all([
        api.get("/student/skills"),
        api.get("/student/achievements"),
      ]);
      setSkills(s.data.items);
      setAchievements(a.data.items);
    } catch (e) {
      setErr(e.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const addSkill = async (e) => {
    e.preventDefault();
    if (!skillForm.name.trim()) return;
    try {
      await api.post("/student/skills", skillForm);
      setSkillForm({ name: "", category: "" });
      await load();
    } catch (ex) {
      setErr(ex.message);
    }
  };

  const delSkill = async (id) => {
    await api.delete(`/student/skills/${id}`);
    setConfirmDel(null);
    await load();
  };

  const addAch = async (e) => {
    e.preventDefault();
    if (!achForm.title.trim()) return;
    try {
      await api.post("/student/achievements", achForm);
      setAchForm({
        title: "",
        category: "",
        organization: "",
        when: "",
        description: "",
      });
      await load();
    } catch (ex) {
      setErr(ex.message);
    }
  };

  const delAch = async (id) => {
    await api.delete(`/student/achievements/${id}`);
    setConfirmDel(null);
    await load();
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {err && (
        <div className="rounded-xl bg-red-50 text-red-700 text-sm px-3 py-2">
          {err}
        </div>
      )}

      {/* ---------- SKILLS SECTION ---------- */}
      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-brand-50 text-brand-600 grid place-items-center">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-semibold text-slate-900">Skills</h2>
              <p className="text-xs text-slate-500">
                {skills.length === 0
                  ? "Programming, leadership, communication, etc."
                  : `${skills.length} skill${skills.length !== 1 ? "s" : ""} on your profile`}
              </p>
            </div>
          </div>
        </div>

        <div className="p-5 space-y-4">
          <form
            onSubmit={addSkill}
            className="grid grid-cols-1 sm:grid-cols-[1fr_200px_auto] gap-2"
          >
            <input
              className="input"
              placeholder="Skill name (e.g. Python programming)"
              value={skillForm.name}
              onChange={(e) =>
                setSkillForm((f) => ({ ...f, name: e.target.value }))
              }
              required
            />
            <select
              className="input"
              value={skillForm.category}
              onChange={(e) =>
                setSkillForm((f) => ({ ...f, category: e.target.value }))
              }
            >
              {SKILL_CATS.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
            <button type="submit" className="btn-primary">
              <Plus className="h-4 w-4" /> Add
            </button>
          </form>

          <div className="flex flex-wrap gap-2">
            {skills.length === 0 ? (
              <div className="text-sm text-slate-500 py-3">
                No skills added yet. Add at least one to strengthen your
                applications.
              </div>
            ) : (
              skills.map((s) => (
                <SkillPill
                  key={s.id}
                  skill={s}
                  onDelete={(item) => setConfirmDel({ type: "skill", item })}
                />
              ))
            )}
          </div>
        </div>
      </div>

      {/* ---------- ACHIEVEMENTS SECTION ---------- */}
      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-amber-50 text-amber-600 grid place-items-center">
              <Trophy className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-semibold text-slate-900">Achievements</h2>
              <p className="text-xs text-slate-500">
                {achievements.length === 0
                  ? "Awards, scholarships, projects, community service."
                  : `${achievements.length} achievement${achievements.length !== 1 ? "s" : ""} on your profile`}
              </p>
            </div>
          </div>
        </div>

        <div className="p-5 space-y-4">
          {/* add form */}
          <form
            onSubmit={addAch}
            className="rounded-xl border border-slate-200 p-4 space-y-3 bg-slate-50/50"
          >
            <div className="flex items-center gap-2 mb-1">
              <Plus className="h-4 w-4 text-slate-400" />
              <h3 className="text-sm font-medium text-slate-700">
                Add new achievement
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                className="input"
                placeholder="Title *"
                value={achForm.title}
                onChange={(e) =>
                  setAchForm((f) => ({ ...f, title: e.target.value }))
                }
                required
              />
              <select
                className="input"
                value={achForm.category}
                onChange={(e) =>
                  setAchForm((f) => ({ ...f, category: e.target.value }))
                }
              >
                {ACH_CATS.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
              <input
                className="input"
                placeholder="Organization / Institution"
                value={achForm.organization}
                onChange={(e) =>
                  setAchForm((f) => ({ ...f, organization: e.target.value }))
                }
              />
              <input
                className="input"
                placeholder="Date / Year"
                value={achForm.when}
                onChange={(e) =>
                  setAchForm((f) => ({ ...f, when: e.target.value }))
                }
              />
              <textarea
                className="input sm:col-span-2 min-h-[80px]"
                placeholder="Description — what did you do, what was the outcome?"
                value={achForm.description}
                onChange={(e) =>
                  setAchForm((f) => ({ ...f, description: e.target.value }))
                }
              />
            </div>

            <div className="flex justify-end">
              <button type="submit" className="btn-primary">
                <Plus className="h-4 w-4" /> Add achievement
              </button>
            </div>
          </form>

          {/* existing achievements */}
          {achievements.length === 0 ? (
            <div className="text-center py-8">
              <div className="h-14 w-14 rounded-2xl bg-amber-50 text-amber-600 grid place-items-center mx-auto mb-3">
                <Trophy className="h-6 w-6" />
              </div>
              <div className="font-medium text-slate-900">
                No achievements yet
              </div>
              <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
                Add awards, scholarships, projects, or volunteer work to stand
                out to reviewers.
              </p>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {achievements.map((a) => (
                <AchievementCard
                  key={a.id}
                  item={a}
                  onDelete={(item) => setConfirmDel({ type: "ach", item })}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ---------- delete confirmation ---------- */}
      {confirmDel && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 grid place-items-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <div className="flex items-center gap-3 mb-3">
              <div className="h-10 w-10 rounded-xl bg-red-50 text-red-600 grid place-items-center">
                <AlertCircle className="h-5 w-5" />
              </div>
              <h3 className="font-semibold text-slate-900">
                Remove {confirmDel.type === "skill" ? "skill" : "achievement"}?
              </h3>
            </div>
            <p className="text-sm text-slate-600 mb-5">
              <b>
                {confirmDel.type === "skill"
                  ? confirmDel.item.name
                  : confirmDel.item.title}
              </b>{" "}
              will be permanently removed from your profile.
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setConfirmDel(null)}
                className="btn-ghost"
              >
                Cancel
              </button>
              <button
                onClick={() =>
                  confirmDel.type === "skill"
                    ? delSkill(confirmDel.item.id)
                    : delAch(confirmDel.item.id)
                }
                className="btn-danger"
              >
                <Trash2 className="h-4 w-4" /> Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}