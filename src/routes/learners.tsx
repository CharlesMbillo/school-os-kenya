import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { RedirectToSignIn } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { admitLearner, loadWorkspace } from "@/lib/school.functions";
import { Card, Shell, WorkspaceMissing } from "@/components/shell";

export const Route = createFileRoute("/learners")({
  loader: () => loadWorkspace(),
  component: Learners,
});

function Learners() {
  const { isPending, user } = useCurrentUserState();
  const data = Route.useLoaderData();
  const router = useRouter();
  const [error, setError] = useState("");
  const [form, setForm] = useState({ name: "", admissionNo: "", grade: "Grade 7", stream: "East", guardian: "" });
  if (isPending) return <main className="p-8">Loading…</main>;
  if (!user) return <RedirectToSignIn />;
  if (!data?.school) return <WorkspaceMissing />;
  const allowed = data.school.active_role === "registrar";
  return (
    <Shell school={data.school}>
      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <Card title="Learner directory">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-muted">
                <tr>
                  <th className="py-2">Admission</th>
                  <th>Name</th>
                  <th>Class</th>
                  <th>Guardian</th>
                  <th>UPI</th>
                </tr>
              </thead>
              <tbody>
                {data.learners.map((l) => (
                  <tr key={l.id} className="border-t border-line">
                    <td className="py-2 font-semibold">{l.admission_no}</td>
                    <td>{l.legal_name}</td>
                    <td>{l.grade} {l.stream}</td>
                    <td>{l.guardian_name}</td>
                    <td className="text-muted">{l.upi}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        <Card title="Admit learner">
          {allowed ? (
            <form
              className="space-y-2"
              onSubmit={async (e) => {
                e.preventDefault();
                setError("");
                try {
                  await admitLearner({ data: form });
                  setForm({ ...form, name: "", admissionNo: "", guardian: "" });
                  await router.invalidate();
                } catch (err) {
                  setError(err instanceof Error ? err.message : "Could not admit");
                }
              }}
            >
              {(["name", "admissionNo", "guardian"] as const).map((key) => (
                <input
                  key={key}
                  required={key !== "guardian"}
                  placeholder={key === "admissionNo" ? "Admission number" : key === "guardian" ? "Guardian name" : "Legal name"}
                  className="w-full rounded-lg border border-line bg-bg px-3 py-2"
                  value={form[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                />
              ))}
              <div className="flex gap-2">
                <input className="w-full rounded-lg border border-line bg-bg px-3 py-2" value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })} />
                <input className="w-full rounded-lg border border-line bg-bg px-3 py-2" value={form.stream} onChange={(e) => setForm({ ...form, stream: e.target.value })} />
              </div>
              {error && <p className="text-sm text-accent">{error}</p>}
              <button className="w-full rounded-xl bg-primary py-3 font-semibold text-primary-ink" type="submit">Save learner</button>
            </form>
          ) : (
            <p className="text-sm text-muted">Switch the role to Registrar to admit a learner. Other roles can read the directory.</p>
          )}
        </Card>
      </div>
    </Shell>
  );
}
