import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { RedirectToSignIn } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { loadWorkspace, saveAssessment } from "@/lib/school.functions";
import { Card, Shell, WorkspaceMissing } from "@/components/shell";

const LEVELS = [
  ["EE", "Exceeding"],
  ["ME", "Meeting"],
  ["AE", "Approaching"],
  ["BE", "Below"],
] as const;

export const Route = createFileRoute("/academics")({
  loader: () => loadWorkspace(),
  component: Academics,
});

function Academics() {
  const { isPending, user } = useCurrentUserState();
  const data = Route.useLoaderData();
  const router = useRouter();
  const [error, setError] = useState("");
  const [form, setForm] = useState({ learnerId: "", subjectId: "", strand: "", level: "ME", note: "" });
  if (isPending) return <main className="p-8">Loading…</main>;
  if (!user) return <RedirectToSignIn />;
  if (!data?.school) return <WorkspaceMissing />;
  const allowed = data.school.active_role === "teacher" || data.school.active_role === "principal";
  const learnerName = Object.fromEntries(data.learners.map((l) => [l.id, `${l.legal_name} · ${l.grade}`]));
  const subjectName = Object.fromEntries(data.subjects.map((s) => [s.id, s.name]));
  return (
    <Shell school={data.school}>
      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <Card title="CBC achievement — Term 1">
          <p className="mb-3 text-sm text-muted">Levels describe the strand. They are not a ranked list, and nothing here changes a fee or a place.</p>
          <ul className="space-y-2 text-sm">
            {data.assessments.map((a) => (
              <li key={a.id} className="rounded-xl border border-line p-3">
                <p className="font-semibold">{learnerName[a.learner_id] ?? a.learner_id}</p>
                <p>{subjectName[a.subject_id] ?? "Subject"} · {a.strand}</p>
                <p className="text-muted">{a.level} · {a.note}</p>
              </li>
            ))}
            {data.assessments.length === 0 && <li className="text-muted">No strands recorded yet.</li>}
          </ul>
        </Card>
        <Card title="Record a strand">
          {allowed ? (
            <form
              className="space-y-2"
              onSubmit={async (e) => {
                e.preventDefault();
                setError("");
                try {
                  await saveAssessment({ data: form });
                  setForm({ ...form, strand: "", note: "" });
                  await router.invalidate();
                } catch (err) {
                  setError(err instanceof Error ? err.message : "Could not save");
                }
              }}
            >
              <select className="w-full rounded-lg border border-line bg-bg px-3 py-2" value={form.learnerId} onChange={(e) => setForm({ ...form, learnerId: e.target.value })} required>
                <option value="">Learner</option>
                {data.learners.map((l) => <option key={l.id} value={l.id}>{l.legal_name}</option>)}
              </select>
              <select className="w-full rounded-lg border border-line bg-bg px-3 py-2" value={form.subjectId} onChange={(e) => setForm({ ...form, subjectId: e.target.value })} required>
                <option value="">Subject</option>
                {data.subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              <input className="w-full rounded-lg border border-line bg-bg px-3 py-2" placeholder="Strand" value={form.strand} onChange={(e) => setForm({ ...form, strand: e.target.value })} required />
              <select className="w-full rounded-lg border border-line bg-bg px-3 py-2" value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })}>
                {LEVELS.map(([value, label]) => <option key={value} value={value}>{value} — {label}</option>)}
              </select>
              <input className="w-full rounded-lg border border-line bg-bg px-3 py-2" placeholder="Short note" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
              {error && <p className="text-sm text-accent">{error}</p>}
              <button className="w-full rounded-xl bg-primary px-4 py-3 font-semibold text-primary-ink" type="submit">Save achievement</button>
            </form>
          ) : (
            <p className="text-sm text-muted">Switch to Teacher or Principal to record achievement.</p>
          )}
        </Card>
      </div>
    </Shell>
  );
}
