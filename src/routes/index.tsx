import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { RedirectToSignIn } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { loadWorkspace, resolveException } from "@/lib/school.functions";
import { Card, Shell, WorkspaceMissing } from "@/components/shell";

export const Route = createFileRoute("/")({
  loader: () => loadWorkspace(),
  component: Home,
});

function Home() {
  const { isPending, user } = useCurrentUserState();
  const data = Route.useLoaderData();
  const router = useRouter();
  if (isPending) return <main className="p-8 text-muted">Opening school workspace…</main>;
  if (!user) return <RedirectToSignIn />;
  if (!data?.school) return <WorkspaceMissing />;
  const open = data.exceptions.filter((e) => e.status === "OPEN");
  const invoiced = data.invoices.reduce((s, i) => s + Number(i.amount), 0);
  const collected = data.receipts.reduce((s, r) => s + Number(r.amount), 0);
  return (
    <Shell school={data.school}>
      <p className="mb-4 max-w-3xl text-muted">
        Operations centre for today. Exceptions stay visible until a person reviews them. AI is not deciding fees, attendance or discipline.
      </p>
      <div className="grid gap-4 md:grid-cols-4">
        {[
          ["Learners", String(data.learners.length)],
          ["Open exceptions", String(open.length)],
          ["Invoiced", `KES ${invoiced.toLocaleString()}`],
          ["Collected", `KES ${collected.toLocaleString()}`],
        ].map(([k, v]) => (
          <div key={k} className="rounded-2xl border border-line bg-surface p-4">
            <p className="text-sm text-muted">{k}</p>
            <p className="mt-1 text-2xl">{v}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["/academics", "Academics", `${data.assessments.length} strand records`],
          ["/timetable", "Timetable", `${data.slots.length} lessons`],
          ["/staff", "Staff", `${data.staff.length} people`],
          ["/stores", "Stores", `${data.stock.filter((s) => Number(s.qty) <= Number(s.reorder_at)).length} to reorder`],
          ["/notices", "Notices", `${data.notices.length} posted`],
          ["/calendar", "Calendar", `${data.calendar.length} dates`],
          ["/privacy", "Privacy", `${data.activities.length} activities`],
          ["/finance", "Fees", `${data.fees.length} fee lines`],
        ].map(([to, label, detail]) => (
          <Link key={to} to={to} className="rounded-2xl border border-line bg-surface p-4">
            <p className="font-semibold">{label}</p>
            <p className="text-sm text-muted">{detail}</p>
          </Link>
        ))}
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card title="Exceptions">
          <ul className="space-y-3">
            {data.exceptions.map((e) => (
              <li key={e.id} className="rounded-xl border border-line p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-accent">{e.category} · {e.status}</p>
                <p className="font-semibold">{e.title}</p>
                <p className="text-sm text-muted">{e.detail}</p>
                {e.status === "OPEN" && (
                  <button
                    className="mt-2 rounded-lg border border-line px-3 py-2 text-sm font-semibold"
                    onClick={async () => {
                      await resolveException({ data: { id: e.id } });
                      await router.invalidate();
                    }}
                  >
                    Mark reviewed
                  </button>
                )}
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Service health">
          <ul className="space-y-2 text-sm">
            {data.incidents.map((i) => (
              <li key={i.id} className="flex justify-between gap-3 rounded-xl bg-warn-bg px-3 py-2 text-warn">
                <span>{i.title}</span>
                <span className="font-semibold">{i.severity}</span>
              </li>
            ))}
            <li className="rounded-xl border border-line px-3 py-2">Daily close: {data.close?.state ?? "NOT_STARTED"} — {data.close?.note}</li>
            <li className="rounded-xl border border-line px-3 py-2">Payment adapter: simulated provider only. No live M-Pesa connection.</li>
          </ul>
        </Card>
      </div>
    </Shell>
  );
}
