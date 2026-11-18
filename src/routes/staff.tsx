import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { RedirectToSignIn } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { addStaffMember, loadWorkspace } from "@/lib/school.functions";
import { Card, Shell, WorkspaceMissing } from "@/components/shell";

export const Route = createFileRoute("/staff")({
  loader: () => loadWorkspace(),
  component: StaffPage,
});

function StaffPage() {
  const { isPending, user } = useCurrentUserState();
  const data = Route.useLoaderData();
  const router = useRouter();
  const [error, setError] = useState("");
  const [form, setForm] = useState({ staffNo: "", fullName: "", roleTitle: "Teacher", department: "Junior school", phone: "" });
  if (isPending) return <main className="p-8">Loading…</main>;
  if (!user) return <RedirectToSignIn />;
  if (!data?.school) return <WorkspaceMissing />;
  const allowed = data.school.active_role === "principal";
  return (
    <Shell school={data.school}>
      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <Card title="Staff roll">
          <p className="mb-3 text-sm text-muted">Directory only. This is not payroll and it does not store national ID numbers.</p>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-muted">
                <tr>
                  <th className="py-2">No.</th>
                  <th>Name</th>
                  <th>Role</th>
                  <th>Department</th>
                </tr>
              </thead>
              <tbody>
                {data.staff.map((s) => (
                  <tr key={s.id} className="border-t border-line">
                    <td className="py-2 font-semibold">{s.staff_no}</td>
                    <td>{s.full_name}</td>
                    <td>{s.role_title}</td>
                    <td className="text-muted">{s.department}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        <Card title="Add a colleague">
          {allowed ? (
            <form
              className="space-y-2"
              onSubmit={async (e) => {
                e.preventDefault();
                setError("");
                try {
                  await addStaffMember({ data: form });
                  setForm({ ...form, staffNo: "", fullName: "", phone: "" });
                  await router.invalidate();
                } catch (err) {
                  setError(err instanceof Error ? err.message : "Could not add");
                }
              }}
            >
              <input className="w-full rounded-lg border border-line bg-bg px-3 py-2" placeholder="Staff number" value={form.staffNo} onChange={(e) => setForm({ ...form, staffNo: e.target.value })} required />
              <input className="w-full rounded-lg border border-line bg-bg px-3 py-2" placeholder="Full name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
              <input className="w-full rounded-lg border border-line bg-bg px-3 py-2" placeholder="Role" value={form.roleTitle} onChange={(e) => setForm({ ...form, roleTitle: e.target.value })} />
              <input className="w-full rounded-lg border border-line bg-bg px-3 py-2" placeholder="Department" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
              <input className="w-full rounded-lg border border-line bg-bg px-3 py-2" placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              {error && <p className="text-sm text-accent">{error}</p>}
              <button className="w-full rounded-xl bg-primary px-4 py-3 font-semibold text-primary-ink" type="submit">Add to the roll</button>
            </form>
          ) : (
            <p className="text-sm text-muted">Switch to Principal to add staff.</p>
          )}
        </Card>
      </div>
    </Shell>
  );
}
