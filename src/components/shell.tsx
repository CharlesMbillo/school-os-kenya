import type { ReactNode } from "react";
import { Link, useRouter } from "@tanstack/react-router";
import { UserButton } from "@/lib/auth/gates";
import { setRole } from "@/lib/school.functions";

const links = [
  { to: "/", label: "Centre" },
  { to: "/learners", label: "Learners" },
  { to: "/attendance", label: "Attendance" },
  { to: "/academics", label: "Academics" },
  { to: "/timetable", label: "Timetable" },
  { to: "/finance", label: "Finance" },
  { to: "/stores", label: "Stores" },
  { to: "/staff", label: "Staff" },
  { to: "/notices", label: "Notices" },
  { to: "/queues", label: "Desk" },
  { to: "/calendar", label: "Calendar" },
  { to: "/privacy", label: "Privacy" },
] as const;

const roles = [
  ["principal", "Principal"],
  ["teacher", "Teacher"],
  ["bursar", "Bursar"],
  ["registrar", "Registrar"],
  ["support", "ICT support"],
] as const;

export function Shell({
  school,
  children,
}: {
  school: { name: string; county: string; active_role: string };
  children: ReactNode;
}) {
  const router = useRouter();
  return (
    <div className="min-h-screen bg-bg text-ink">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">SchoolOS Kenya</p>
            <h1 className="text-2xl leading-tight">{school.name}</h1>
            <p className="text-sm text-muted">{school.county} · synthetic demo school · KES</p>
          </div>
          <div className="flex items-center gap-3">
            <label className="text-sm text-muted">
              Acting as
              <select
                className="ml-2 rounded-lg border border-line bg-bg px-3 py-2 text-ink"
                value={school.active_role}
                onChange={async (e) => {
                  await setRole({ data: { role: e.target.value as "principal" } });
                  await router.invalidate();
                }}
              >
                {roles.map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </label>
            <UserButton />
          </div>
        </div>
        <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 pb-3">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="shrink-0 rounded-full px-4 py-2 text-sm font-semibold text-muted"
              activeProps={{ className: "shrink-0 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-ink" }}
              activeOptions={{ exact: l.to === "/" }}
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
    </div>
  );
}

export function WorkspaceMissing() {
  const router = useRouter();
  return (
    <main className="mx-auto max-w-lg px-4 py-16">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">SchoolOS Kenya</p>
      <h1 className="mt-2 text-3xl">The school did not open</h1>
      <p className="mt-3 text-muted">
        You are signed in. Reload the school.
      </p>
      <button
        className="mt-6 rounded-xl bg-primary px-4 py-3 font-semibold text-primary-ink"
        onClick={() => router.invalidate()}
      >
        Reload the school
      </button>
    </main>
  );
}

export function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-surface p-4">
      <h2 className="mb-3 text-xl">{title}</h2>
      {children}
    </section>
  );
}
