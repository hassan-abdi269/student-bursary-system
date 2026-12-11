import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, CheckCircle2, Send } from "lucide-react";
import { api } from "../../App";

const STEPS = ["Student information", "Financial information", "Motivation", "Review & submit"];

export default function ApplicationWizard() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [bursary, setBursary] = useState(null);
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState("");
  const [done, setDone] = useState(null);

  const [fin, setFin] = useState({
    annual_fees: "", outstanding_balance: "", amount_paid: "",
    amount_requested: "", household_income: "", dependants: "", other_aid: "",
  });
  const [motivation, setMotivation] = useState("");

  useEffect(() => {
    Promise.all([api.get(`/bursaries/${id}`), api.get("/student/profile")])
      .then(([b, p]) => {
        setBursary(b.data.bursary);
        setStudent(p.data.user);
      })
      .catch((e) => setErr(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  const onChangeFin = (e) => setFin((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async () => {
    setErr(""); setSubmitting(true);
    try {
      const payload = {
        bursary_id: Number(id),
        motivation,
        annual_fees: fin.annual_fees || null,
        outstanding_balance: fin.outstanding_balance || null,
        amount_paid: fin.amount_paid || null,
        amount_requested: fin.amount_requested || null,
        household_income: fin.household_income || null,
        dependants: fin.dependants || null,
        other_aid: fin.other_aid || null,
      };
      const { data } = await api.post("/applications", payload);
      setDone(data.application);
    } catch (e) { setErr(e.message); }
    finally { setSubmitting(false); }
  };

  if (loading) return <div className="text-slate-500 text-sm">Loading…</div>;
  if (err && !bursary) return <div className="rounded-xl bg-red-50 text-red-700 text-sm px-3 py-2">{err}</div>;

  if (done) {
    return (
      <div className="max-w-xl mx-auto card p-8 text-center">
        <div className="h-14 w-14 rounded-full bg-green-50 text-green-600 grid place-items-center mx-auto">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <h2 className="mt-4 text-xl font-bold text-slate-900">Application submitted</h2>
        <p className="mt-2 text-sm text-slate-600">
          Your reference is <b className="font-mono">{done.ref}</b>. Track its status from your applications page.
        </p>
        <div className="mt-6 flex gap-2 justify-center">
          <Link to="/student/applications" className="btn-primary">View my applications</Link>
          <Link to="/student/bursaries" className="btn-ghost">Browse more</Link>
        </div>
      </div>
    );
  }

  const pct = Math.round(((step - 1) / (STEPS.length - 1)) * 100);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Link to={`/student/bursaries/${id}`} className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900">
        <ChevronLeft className="h-4 w-4" /> Back to bursary
      </Link>

      <div>
        <div className="text-xs text-slate-500 mb-1">Applying for</div>
        <div className="font-semibold text-slate-900">{bursary?.name}</div>
        <div className="mt-3 flex items-center justify-between text-sm">
          <span className="text-slate-600">Step {step} of {STEPS.length}</span>
          <span className="font-semibold text-slate-900">{pct}%</span>
        </div>
        <div className="mt-1 h-2 rounded-full bg-slate-100 overflow-hidden">
          <div className="h-full bg-brand-600 transition-all" style={{ width: `${pct}%` }} />
        </div>
        <div className="mt-3 text-lg font-semibold text-slate-900">{STEPS[step - 1]}</div>
      </div>

      {err && <div className="rounded-xl bg-red-50 text-red-700 text-sm px-3 py-2">{err}</div>}

      <div className="card p-6">
        {step === 1 && (
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-slate-500">Name</span><span className="font-medium text-slate-900">{student?.full_name}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Student ref</span><span className="font-medium text-slate-900">{student?.student_ref}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Education level</span><span className="font-medium text-slate-900">{student?.education_level}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Email</span><span className="font-medium text-slate-900">{student?.email}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Phone</span><span className="font-medium text-slate-900">{student?.phone}</span></div>
            <p className="pt-3 text-xs text-slate-500">These details come from your profile. <Link to="/student/biodata" className="underline">Update biodata</Link>.</p>
          </div>
        )}

        {step === 2 && (
          <div className="grid sm:grid-cols-2 gap-4">
            <div><label className="label">Annual school fees</label>
              <input name="annual_fees" type="number" className="input" value={fin.annual_fees} onChange={onChangeFin} /></div>
            <div><label className="label">Outstanding balance</label>
              <input name="outstanding_balance" type="number" className="input" value={fin.outstanding_balance} onChange={onChangeFin} /></div>
            <div><label className="label">Amount already paid</label>
              <input name="amount_paid" type="number" className="input" value={fin.amount_paid} onChange={onChangeFin} /></div>
            <div><label className="label">Amount requested (KES)</label>
              <input name="amount_requested" type="number" className="input" value={fin.amount_requested} onChange={onChangeFin} /></div>
            <div><label className="label">Monthly household income</label>
              <input name="household_income" type="number" className="input" value={fin.household_income} onChange={onChangeFin} /></div>
            <div><label className="label">Number of dependants</label>
              <input name="dependants" type="number" className="input" value={fin.dependants} onChange={onChangeFin} /></div>
            <div className="sm:col-span-2"><label className="label">Other financial assistance received</label>
              <input name="other_aid" className="input" value={fin.other_aid} onChange={onChangeFin} /></div>
          </div>
        )}

        {step === 3 && (
          <div>
            <label className="label">Motivation</label>
            <textarea
              className="input min-h-[160px]"
              placeholder="Explain why you need this bursary, your financial challenges, your educational goals, and how the bursary will help."
              value={motivation}
              onChange={(e) => setMotivation(e.target.value)}
            />
            <p className="mt-2 text-xs text-slate-500">{motivation.length} characters · required.</p>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4 text-sm">
            <div>
              <h4 className="font-semibold text-slate-900 mb-2">Financial information</h4>
              <div className="grid sm:grid-cols-2 gap-2">
                <div className="text-slate-600">Annual fees: <b className="text-slate-900">KES {Number(fin.annual_fees || 0).toLocaleString()}</b></div>
                <div className="text-slate-600">Outstanding: <b className="text-slate-900">KES {Number(fin.outstanding_balance || 0).toLocaleString()}</b></div>
                <div className="text-slate-600">Paid: <b className="text-slate-900">KES {Number(fin.amount_paid || 0).toLocaleString()}</b></div>
                <div className="text-slate-600">Requested: <b className="text-slate-900">KES {Number(fin.amount_requested || 0).toLocaleString()}</b></div>
                <div className="text-slate-600">Household income: <b className="text-slate-900">KES {Number(fin.household_income || 0).toLocaleString()}</b></div>
                <div className="text-slate-600">Dependants: <b className="text-slate-900">{fin.dependants || 0}</b></div>
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-slate-900 mb-2">Motivation</h4>
              <p className="text-slate-700 whitespace-pre-line">{motivation || "— not provided —"}</p>
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between">
        <button onClick={() => setStep((s) => Math.max(1, s - 1))} disabled={step === 1} className="btn-ghost">
          <ChevronLeft className="h-4 w-4" /> Back
        </button>
        {step < STEPS.length ? (
          <button
            onClick={() => setStep((s) => s + 1)}
            disabled={step === 3 && !motivation.trim()}
            className="btn-primary"
          >
            Next <ChevronRight className="h-4 w-4" />
          </button>
        ) : (
          <button onClick={submit} disabled={submitting} className="btn-primary">
            <Send className="h-4 w-4" /> {submitting ? "Submitting…" : "Submit application"}
          </button>
        )}
      </div>
    </div>
  );
}