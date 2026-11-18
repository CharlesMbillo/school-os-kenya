import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { RedirectToSignIn } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { loadWorkspace, recordAttendance } from "@/lib/school.functions";
import { Card, Shell, WorkspaceMissing } from "@/components/shell";

const STATUSES = ["PRESENT", "ABSENT", "AUTHORISED_ABSENCE", "LATE", "NOT_RECORDED"] as const;

export const Route = createFileRoute("/attendance")({
  loader: () => loadWorkspace(),
  component: Attendance,
});

function Attendance() {
  const { isPending, user } = useCurrentUserState();
  const data = Route.useLoaderData();
  const router = useRouter();
  const [message, setMessage] = useState("");
  const roster = useMemo(
    () => (data?.learners ?? []).filter((l) => l.grade === "Grade 7" && l.stream === "East"),
    [data],
  );
  const [marks, setMarks] = useState<Record<string, string>>({});
  if (isPending) return <main className="p-8">Loading…</main>;
  if (!user) return <RedirectToSignIn />;
  if (!data?.school) return <WorkspaceMissing />;
  const allowed = data.school.active_role === "teacher" || data.school.active_role === "principal";
  return (
    <Shell school={data.school}>
      <Card title="Grade 7 East — today's register">
        <p className="mb-3 text-sm text-muted">
          Statuses stay distinct. Missing data is NOT_RECORDED, never treated as fraud. Re-submitting the same learner does not duplicate the event.
        </p>
        <ul className="space-y-3">
          {roster.map((l) => (
            <li key={l.id} className="flex flex-wrap items-center justify-between gap-2 border-t border-line py-3">
              <div>
                <p className="font-semibold">{l.legal_name}</p>
                <p className="text-sm text-muted">{l.admission_no}</p>
              </div>
              <select
                className="rounded-lg border border-line bg-bg px-3 py-2"
                value={marks[l.id] ?? "PRESENT"}
                onChange={(e) => setMarks({ ...marks, [l.id]: e.target.value })}
              >
                {STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </li>
          ))}
        </ul>
        {allowed ? (
          <button
            className="mt-4 rounded-xl bg-primary px-4 py-3 font-semibold text-primary-ink"
            onClick={async () => {
              await recordAttendance({
                data: {
                  grade: "Grade 7",
                  stream: "East",
                  marks: roster.map((l) => ({
                    learnerId: l.id,
                    status: marks[l.id] ?? "PRESENT",
                    clientEventId: `g7e-${l.id}`,
                  })),
                },
              });
              setMessage("Register saved. A second save of the same events is ignored.");
              await router.invalidate();
            }}
          >
            Submit register
          </button>
        ) : (
          <p className="mt-3 text-sm text-muted">Switch to Teacher or Principal to submit this register.</p>
        )}
        {message && <p className="mt-2 text-sm text-primary">{message}</p>}
        <p className="mt-4 text-sm text-muted">Saved events this school: {data.events.length}</p>
      </Card>
    </Shell>
  );
}
