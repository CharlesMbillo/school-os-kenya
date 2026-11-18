import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { GROK_PROVIDERS, authClient, authEnabled, signIn } from "@/lib/auth/client";

export const Route = createFileRoute("/login")({ component: Login });

const BEARER_KEY = "grok-auth.bearer-token";

function keepSession(token: string | null | undefined) {
  if (!token || typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(BEARER_KEY, token);
  } catch {
    /* the cookie still applies outside the embedded preview */
  }
}

function Login() {
  const [mode, setMode] = useState<"in" | "up">("up");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (password.length < 8) {
      setError("Use at least 8 characters.");
      return;
    }
    setPending(true);
    try {
      const result =
        mode === "up"
          ? await authClient.signUp.email({
              name: name.trim() || "School admin",
              email: email.trim(),
              password,
            })
          : await authClient.signIn.email({
              email: email.trim(),
              password,
            });
      if (result.error) {
        setError(result.error.message ?? "Sign-in failed.");
        setPending(false);
        return;
      }
      keepSession(result.data?.token);
      window.location.assign("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-in failed.");
      setPending(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-bg p-6">
      <div className="w-full max-w-md rounded-2xl border border-line bg-surface p-8">
        <p className="text-sm font-semibold tracking-wide text-primary">SchoolOS Kenya</p>
        <h1 className="mt-2 text-3xl text-ink">Sign in to your school</h1>
        <p className="mt-2 text-muted">Email and password. One account for this school.</p>
        <form className="mt-6 space-y-3" onSubmit={onSubmit}>
          {mode === "up" && (
            <input
              className="w-full rounded-lg border border-line bg-bg px-3 py-3"
              placeholder="Your name"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          )}
          <input
            required
            type="email"
            className="w-full rounded-lg border border-line bg-bg px-3 py-3"
            placeholder="Email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            required
            type="password"
            className="w-full rounded-lg border border-line bg-bg px-3 py-3"
            placeholder="Password (8 or more characters)"
            autoComplete={mode === "up" ? "new-password" : "current-password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {error && <p className="text-sm text-accent">{error}</p>}
          <button
            type="submit"
            disabled={pending || !authEnabled}
            className="w-full rounded-xl bg-primary px-4 py-3 font-semibold text-primary-ink disabled:opacity-60"
          >
            {pending ? "Opening the school…" : mode === "up" ? "Create school account" : "Sign in"}
          </button>
        </form>
        <button
          type="button"
          className="mt-3 text-sm font-semibold text-primary"
          onClick={() => {
            setError("");
            setMode(mode === "up" ? "in" : "up");
          }}
        >
          {mode === "up" ? "I already have an account" : "Create a school account"}
        </button>
        <div className="mt-6 space-y-2 border-t border-line pt-4">
            {authEnabled &&
              GROK_PROVIDERS.map((p) => (
                <button
                  key={p.providerId}
                  type="button"
                  onClick={() => signIn(p.providerId, { callbackURL: "/" })}
                  className="w-full rounded-xl border border-line px-4 py-3 text-sm font-semibold"
                >
                  Continue with {p.label}
                </button>
              ))}
        </div>
      </div>
    </main>
  );
}
