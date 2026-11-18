import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { RedirectToSignIn } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { addCalendarEvent, loadWorkspace } from "@/lib/school.functions";
import { Card, Shell, WorkspaceMissing } from "@/components/shell";

const KINDS = ["TERM", "BREAK", "ACADEMIC", "COMMUNITY", "OTHER"];

export const Route = createFileRoute("/calendar")({
  loader: () => loadWorkspace(),
  component: CalendarPage,
});

function CalendarPage() {
  const { isPending, user } = useCurrentUserState();
  const data = Route.useLoaderData();
  const router = useRouter();
  const [error, setError] = useState("");
  const [form, setForm] = useState({ eventDate: "2026-03-12", title: "", kind: "ACADEMIC" });
  if (isPending) return <main className="p-8">Loading…</main>;
  if (!user) return <RedirectToSignIn />;
  if (!data?.school) return <WorkspaceMissing />;
  const allowed = data.school.active_role === "principal" || data.school.active_role === "registrar";
  return (
    <Shell school={data.school}>
      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <Card title="Term calendar">
          <ul className="space-y-2">
            {data.calendar.map((c) => (
              <li key={c.id} className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line py-3">
                <span>
                  <span className="font-semibold">{c.title}</span>
                  <span className="ml-2 text-sm text-muted">{c.kind}</span>
                </span>
                <span className="text-sm">{c.event_date}</span>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Add a date">
          {allowed ? (
            <form
              className="space-y-2"
              onSubmit={async (e) => {
                e.preventDefault();
                setError("");
                try {
                  await addCalendarEvent({ data: form });
                  setForm({ ...form, title: "" });
                  await router.invalidate();
                } catch (err) {
                  setError(err instanceof Error ? err.message : "Could not add");
                }
              }}
            >
              <input type="date" className="w-full rounded-lg border border-line bg-bg px-3 py-2" value={form.eventDate} onChange={(e) => setForm({ ...form, eventDate: e.target.value })} required />
              <input className="w-full rounded-lg border border-line bg-bg px-3 py-2" placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
              <select className="w-full rounded-lg border border-line bg-bg px-3 py-2" value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value })}>
                {KINDS.map((k) => <option key={k}>{k}</option>)}
              </select>
              {error && <p className="text-sm text-accent">{error}</p>}
              <button className="w-full rounded-xl bg-primary px-4 py-3 font-semibold text-primary-ink" type="submit">Add to the calendar</button>
            </form>
          ) : (
            <p className="text-sm text-muted">Switch to Principal or Registrar to add a date.</p>
          )}
        </Card>
      </div>
    </Shell>
  );
}
