import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { RedirectToSignIn } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { addProcessingActivity, loadWorkspace } from "@/lib/school.functions";
import { Card, Shell, WorkspaceMissing } from "@/components/shell";

export const Route = createFileRoute("/privacy")({
  loader: () => loadWorkspace(),
  component: Privacy,
});

function Privacy() {
  const { isPending, user } = useCurrentUserState();
  const data = Route.useLoaderData();
  const router = useRouter();
  const [error, setError] = useState("");
  const [form, setForm] = useState({ activity: "", dataClasses: "", lawfulBasis: "", retention: "" });
  if (isPending) return <main className="p-8">Loading…</main>;
  if (!user) return <RedirectToSignIn />;
  if (!data?.school) return <WorkspaceMissing />;
  const allowed = data.school.active_role === "principal";
  return (
    <Shell school={data.school}>
      <p className="mb-4 max-w-3xl text-sm text-muted">
        A working record of what this demo school processes. It is not an ODPC registration, not a privacy policy, and not legal advice. Photographs, health notes and location are not collected here.
      </p>
      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <Card title="Processing register">
          <ul className="space-y-3">
            {data.activities.map((a) => (
              <li key={a.id} className="rounded-xl border border-line p-3 text-sm">
                <p className="font-semibold">{a.activity}</p>
                <p className="mt-1">{a.data_classes}</p>
                <p className="text-muted">{a.lawful_basis}</p>
                <p className="text-muted">Keep: {a.retention}. {a.processor}.</p>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Add an activity">
          {allowed ? (
            <form
              className="space-y-2"
              onSubmit={async (e) => {
                e.preventDefault();
                setError("");
                try {
                  await addProcessingActivity({ data: form });
                  setForm({ activity: "", dataClasses: "", lawfulBasis: "", retention: "" });
                  await router.invalidate();
                } catch (err) {
                  setError(err instanceof Error ? err.message : "Could not add");
                }
              }}
            >
              <input className="w-full rounded-lg border border-line bg-bg px-3 py-2" placeholder="Activity" value={form.activity} onChange={(e) => setForm({ ...form, activity: e.target.value })} required />
              <input className="w-full rounded-lg border border-line bg-bg px-3 py-2" placeholder="Data involved" value={form.dataClasses} onChange={(e) => setForm({ ...form, dataClasses: e.target.value })} required />
              <input className="w-full rounded-lg border border-line bg-bg px-3 py-2" placeholder="Why the school holds it" value={form.lawfulBasis} onChange={(e) => setForm({ ...form, lawfulBasis: e.target.value })} />
              <input className="w-full rounded-lg border border-line bg-bg px-3 py-2" placeholder="How long it is kept" value={form.retention} onChange={(e) => setForm({ ...form, retention: e.target.value })} />
              {error && <p className="text-sm text-accent">{error}</p>}
              <button className="w-full rounded-xl bg-primary px-4 py-3 font-semibold text-primary-ink" type="submit">Add to the register</button>
            </form>
          ) : (
            <p className="text-sm text-muted">Switch to Principal to update the register.</p>
          )}
        </Card>
      </div>
    </Shell>
  );
}
