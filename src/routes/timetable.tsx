import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { RedirectToSignIn } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { addSlot, loadWorkspace } from "@/lib/school.functions";
import { Card, Shell, WorkspaceMissing } from "@/components/shell";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];

export const Route = createFileRoute("/timetable")({
  loader: () => loadWorkspace(),
  component: Timetable,
});

function Timetable() {
  const { isPending, user } = useCurrentUserState();
  const data = Route.useLoaderData();
  const router = useRouter();
  const [error, setError] = useState("");
  const [form, setForm] = useState({ day: "Mon", period: "1", grade: "Grade 7", stream: "East", subject: "", teacher: "", room: "" });
  if (isPending) return <main className="p-8">Loading…</main>;
  if (!user) return <RedirectToSignIn />;
  if (!data?.school) return <WorkspaceMissing />;
  const allowed = data.school.active_role === "principal";
  return (
    <Shell school={data.school}>
      <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
        <Card title="Week — Grade 7 East and any added lessons">
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {DAYS.map((day) => (
              <div key={day}>
                <p className="mb-2 font-semibold">{day}</p>
                <ul className="space-y-2 text-sm">
                  {data.slots
                    .filter((s) => s.day === day)
                    .sort((a, b) => a.period.localeCompare(b.period))
                    .map((s) => (
                      <li key={s.id} className="rounded-xl border border-line p-2">
                        <p className="font-semibold">P{s.period} · {s.subject}</p>
                        <p className="text-muted">{s.grade} {s.stream} · {s.teacher} · {s.room}</p>
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
        </Card>
        <Card title="Add a lesson">
          {allowed ? (
            <form
              className="space-y-2"
              onSubmit={async (e) => {
                e.preventDefault();
                setError("");
                try {
                  await addSlot({ data: form });
                  setForm({ ...form, subject: "", teacher: "", room: "" });
                  await router.invalidate();
                } catch (err) {
                  setError(err instanceof Error ? err.message : "Could not add");
                }
              }}
            >
              <div className="flex gap-2">
                <select className="w-full rounded-lg border border-line bg-bg px-3 py-2" value={form.day} onChange={(e) => setForm({ ...form, day: e.target.value })}>
                  {DAYS.map((d) => <option key={d}>{d}</option>)}
                </select>
                <select className="w-full rounded-lg border border-line bg-bg px-3 py-2" value={form.period} onChange={(e) => setForm({ ...form, period: e.target.value })}>
                  {["1", "2", "3", "4", "5"].map((p) => <option key={p} value={p}>Period {p}</option>)}
                </select>
              </div>
              <input className="w-full rounded-lg border border-line bg-bg px-3 py-2" placeholder="Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required />
              <input className="w-full rounded-lg border border-line bg-bg px-3 py-2" placeholder="Teacher" value={form.teacher} onChange={(e) => setForm({ ...form, teacher: e.target.value })} required />
              <input className="w-full rounded-lg border border-line bg-bg px-3 py-2" placeholder="Room" value={form.room} onChange={(e) => setForm({ ...form, room: e.target.value })} />
              {error && <p className="text-sm text-accent">{error}</p>}
              <button className="w-full rounded-xl bg-primary px-4 py-3 font-semibold text-primary-ink" type="submit">Add lesson</button>
            </form>
          ) : (
            <p className="text-sm text-muted">Switch to Principal to change the timetable.</p>
          )}
        </Card>
      </div>
    </Shell>
  );
}
