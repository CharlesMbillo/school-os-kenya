import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { RedirectToSignIn } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { loadWorkspace, postNotice } from "@/lib/school.functions";
import { Card, Shell, WorkspaceMissing } from "@/components/shell";

export const Route = createFileRoute("/notices")({
  loader: () => loadWorkspace(),
  component: Notices,
});

function Notices() {
  const { isPending, user } = useCurrentUserState();
  const data = Route.useLoaderData();
  const router = useRouter();
  const [error, setError] = useState("");
  const [form, setForm] = useState({ audience: "All guardians", title: "", body: "", channel: "IN_APP" });
  if (isPending) return <main className="p-8">Loading…</main>;
  if (!user) return <RedirectToSignIn />;
  if (!data?.school) return <WorkspaceMissing />;
  const allowed = data.school.active_role === "principal";
  return (
    <Shell school={data.school}>
      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <Card title="Notices">
          <ul className="space-y-3">
            {data.notices.map((n) => (
              <li key={n.id} className="rounded-xl border border-line p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-accent">{n.status} · {n.channel === "SMS_SIMULATED" ? "SMS queued, not sent" : "In the app"}</p>
                <p className="font-semibold">{n.title}</p>
                <p className="text-sm text-muted">{n.audience}</p>
                <p className="mt-1 text-sm">{n.body}</p>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Post a notice">
          {allowed ? (
            <form
              className="space-y-2"
              onSubmit={async (e) => {
                e.preventDefault();
                setError("");
                try {
                  await postNotice({ data: form });
                  setForm({ ...form, title: "", body: "" });
                  await router.invalidate();
                } catch (err) {
                  setError(err instanceof Error ? err.message : "Could not post");
                }
              }}
            >
              <input className="w-full rounded-lg border border-line bg-bg px-3 py-2" value={form.audience} onChange={(e) => setForm({ ...form, audience: e.target.value })} />
              <input className="w-full rounded-lg border border-line bg-bg px-3 py-2" placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
              <textarea className="w-full rounded-lg border border-line bg-bg px-3 py-2" rows={4} placeholder="Message" value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} required />
              <select className="w-full rounded-lg border border-line bg-bg px-3 py-2" value={form.channel} onChange={(e) => setForm({ ...form, channel: e.target.value })}>
                <option value="IN_APP">Show in the app</option>
                <option value="SMS_SIMULATED">Queue as SMS (not sent)</option>
              </select>
              {error && <p className="text-sm text-accent">{error}</p>}
              <button className="w-full rounded-xl bg-primary px-4 py-3 font-semibold text-primary-ink" type="submit">Post</button>
            </form>
          ) : (
            <p className="text-sm text-muted">Switch to Principal to post a notice.</p>
          )}
        </Card>
      </div>
    </Shell>
  );
}
