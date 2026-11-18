import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { RedirectToSignIn } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { loadWorkspace, ingestPayment, submitClose } from "@/lib/school.functions";
import { Card, Shell, WorkspaceMissing } from "@/components/shell";

export const Route = createFileRoute("/finance")({
  loader: () => loadWorkspace(),
  component: Finance,
});

function Finance() {
  const { isPending, user } = useCurrentUserState();
  const data = Route.useLoaderData();
  const router = useRouter();
  const [eventId, setEventId] = useState("TXN-DEMO-20001");
  const [account, setAccount] = useState("STU-00422");
  const [amount, setAmount] = useState("8000.00");
  const [note, setNote] = useState("");
  if (isPending) return <main className="p-8">Loading…</main>;
  if (!user) return <RedirectToSignIn />;
  if (!data?.school) return <WorkspaceMissing />;
  const bursar = data.school.active_role === "bursar";
  const names = Object.fromEntries(data.learners.map((l) => [l.id, l.legal_name]));
  return (
    <Shell school={data.school}>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Invoices">
          <ul className="space-y-2 text-sm">
            {data.invoices.map((i) => (
              <li key={i.id} className="flex justify-between border-b border-line py-2">
                <span>{i.invoice_no} · {names[i.learner_id] ?? i.learner_id}<br /><span className="text-muted">{i.description}</span></span>
                <span className="font-semibold">KES {Number(i.amount).toLocaleString()}</span>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Receipts">
          <ul className="space-y-2 text-sm">
            {data.receipts.map((r) => (
              <li key={r.id} className="rounded-xl border border-line p-3">
                <p className="font-semibold">{r.receipt_no} · KES {Number(r.amount).toLocaleString()}</p>
                <p className="text-muted">{r.provider_event_id} · {r.allocation_status}{r.learner_id ? ` · ${names[r.learner_id] ?? ""}` : " · no learner match"}</p>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Simulated provider event">
          <p className="mb-2 text-sm text-muted">Same event id twice creates one receipt. An unknown admission number stays unallocated.</p>
          {bursar ? (
            <form
              className="space-y-2"
              onSubmit={async (e) => {
                e.preventDefault();
                const res = await ingestPayment({ data: { providerEventId: eventId, accountRef: account, amount } });
                setNote(res.duplicate ? "Duplicate ignored. One receipt only." : res.matched ? "Matched and allocated." : "Stored as unallocated.");
                await router.invalidate();
              }}
            >
              <input className="w-full rounded-lg border border-line bg-bg px-3 py-2" value={eventId} onChange={(e) => setEventId(e.target.value)} />
              <input className="w-full rounded-lg border border-line bg-bg px-3 py-2" value={account} onChange={(e) => setAccount(e.target.value)} placeholder="Admission number" />
              <input className="w-full rounded-lg border border-line bg-bg px-3 py-2" value={amount} onChange={(e) => setAmount(e.target.value)} />
              <button className="rounded-xl bg-primary px-4 py-3 font-semibold text-primary-ink" type="submit">Ingest payment</button>
            </form>
          ) : (
            <p className="text-sm text-muted">Switch to Bursar to post payments.</p>
          )}
          {note && <p className="mt-2 text-sm text-primary">{note}</p>}
        </Card>
        <Card title="Term 1 fee structure">
          <ul className="space-y-2 text-sm">
            {data.fees.map((f) => (
              <li key={f.id} className="flex justify-between gap-3 border-b border-line py-2">
                <span>{f.grade} · {f.name}</span>
                <span className="font-semibold">KES {Number(f.amount).toLocaleString()}</span>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Daily close">
          <p className="text-sm">State: <strong>{data.close?.state}</strong></p>
          <p className="mt-1 text-sm text-muted">{data.close?.note}</p>
          {bursar && data.close?.state !== "PENDING_REVIEW" && (
            <button
              className="mt-3 rounded-xl border border-line px-4 py-3 font-semibold"
              onClick={async () => {
                await submitClose();
                await router.invalidate();
              }}
            >
              Submit for checker review
            </button>
          )}
          <p className="mt-3 text-sm text-muted">A principal cannot self-approve a bursar's close in this slice. The residual exception stays on the operations centre.</p>
        </Card>
      </div>
    </Shell>
  );
}
