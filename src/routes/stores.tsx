import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { RedirectToSignIn } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { loadWorkspace, moveStock } from "@/lib/school.functions";
import { Card, Shell, WorkspaceMissing } from "@/components/shell";

export const Route = createFileRoute("/stores")({
  loader: () => loadWorkspace(),
  component: Stores,
});

function Stores() {
  const { isPending, user } = useCurrentUserState();
  const data = Route.useLoaderData();
  const router = useRouter();
  const [error, setError] = useState("");
  const [itemId, setItemId] = useState("");
  const [qty, setQty] = useState("-1");
  const [reason, setReason] = useState("");
  if (isPending) return <main className="p-8">Loading…</main>;
  if (!user) return <RedirectToSignIn />;
  if (!data?.school) return <WorkspaceMissing />;
  const allowed = data.school.active_role === "bursar" || data.school.active_role === "principal";
  const names = Object.fromEntries(data.stock.map((s) => [s.id, s.name]));
  return (
    <Shell school={data.school}>
      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <Card title="School store">
            <p className="mb-3 text-sm text-muted">Textbooks, stationery and uniform. An issue cannot take the quantity below zero.</p>
            <ul className="space-y-2 text-sm">
              {data.stock.map((s) => {
                const low = Number(s.qty) <= Number(s.reorder_at);
                return (
                  <li key={s.id} className={`flex items-center justify-between gap-3 rounded-xl border border-line p-3 ${low ? "bg-warn-bg text-warn" : ""}`}>
                    <span>
                      <span className="font-semibold">{s.name}</span>
                      <span className="block text-sm opacity-80">{s.sku} · {s.category} · KES {Number(s.unit_price).toLocaleString()}</span>
                    </span>
                    <span className="font-semibold">{s.qty}{low ? " · reorder" : ""}</span>
                  </li>
                );
              })}
            </ul>
          </Card>
          <Card title="Recent movements">
            <ul className="space-y-2 text-sm">
              {data.moves.map((m) => (
                <li key={m.id} className="flex justify-between gap-3 border-b border-line py-2">
                  <span>{names[m.item_id] ?? "Item"} · {m.reason}</span>
                  <span className="font-semibold">{m.qty > 0 ? `+${m.qty}` : m.qty}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
        <Card title="Receive or issue">
          {allowed ? (
            <form
              className="space-y-2"
              onSubmit={async (e) => {
                e.preventDefault();
                setError("");
                try {
                  await moveStock({ data: { itemId, qty: Number(qty), reason } });
                  setReason("");
                  await router.invalidate();
                } catch (err) {
                  setError(err instanceof Error ? err.message : "Could not update stock");
                }
              }}
            >
              <select className="w-full rounded-lg border border-line bg-bg px-3 py-2" value={itemId} onChange={(e) => setItemId(e.target.value)} required>
                <option value="">Item</option>
                {data.stock.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              <input className="w-full rounded-lg border border-line bg-bg px-3 py-2" value={qty} onChange={(e) => setQty(e.target.value)} placeholder="Quantity, negative to issue" />
              <input className="w-full rounded-lg border border-line bg-bg px-3 py-2" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason" />
              {error && <p className="text-sm text-accent">{error}</p>}
              <button className="w-full rounded-xl bg-primary px-4 py-3 font-semibold text-primary-ink" type="submit">Post movement</button>
            </form>
          ) : (
            <p className="text-sm text-muted">Switch to Bursar or Principal to move stock.</p>
          )}
        </Card>
      </div>
    </Shell>
  );
}
