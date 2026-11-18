import { createFileRoute, useRouter } from "@tanstack/react-router";
import { RedirectToSignIn } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { advanceTicket, loadWorkspace } from "@/lib/school.functions";
import { Card, Shell, WorkspaceMissing } from "@/components/shell";

export const Route = createFileRoute("/queues")({
  loader: () => loadWorkspace(),
  component: Queues,
});

function Queues() {
  const { isPending, user } = useCurrentUserState();
  const data = Route.useLoaderData();
  const router = useRouter();
  if (isPending) return <main className="p-8">Loading…</main>;
  if (!user) return <RedirectToSignIn />;
  if (!data?.school) return <WorkspaceMissing />;
  const allowed = data.school.active_role === "support" || data.school.active_role === "principal";
  return (
    <Shell school={data.school}>
      <Card title="Service desk">
        <p className="mb-3 text-sm text-muted">Tickets show the reason for the visit, not learner results or fee balances on a public board.</p>
        <ul className="space-y-3">
          {data.tickets.map((t) => (
            <li key={t.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line p-3">
              <div>
                <p className="font-semibold">{t.ticket_no} · {t.service_point}</p>
                <p className="text-sm text-muted">{t.visitor_label}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-primary">{t.status}</span>
                {allowed && t.status !== "DONE" && (
                  <button
                    className="rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-ink"
                    onClick={async () => {
                      await advanceTicket({ data: { id: t.id } });
                      await router.invalidate();
                    }}
                  >
                    Advance
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
        {!allowed && <p className="mt-3 text-sm text-muted">Switch to ICT support or Principal to move the queue.</p>}
      </Card>
    </Shell>
  );
}
