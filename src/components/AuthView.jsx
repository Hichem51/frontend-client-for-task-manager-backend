import { useMemo, useState } from "react";
import { API_URL } from "../lib/api";

const initialLogin = {
  email: "",
  password: "",
};

const initialRegister = {
  name: "",
  email: "",
  password: "",
  role: "USER",
  adminSecret: "",
};

export default function AuthView({ authMode, busy, error, onLogin, onRegister, onModeChange }) {
  const [loginForm, setLoginForm] = useState(initialLogin);
  const [registerForm, setRegisterForm] = useState(initialRegister);
  const previewMode = useMemo(
    () => (authMode === "login" ? "Command center" : "Launch your workflow"),
    [authMode]
  );

  const submitLogin = async (event) => {
    event.preventDefault();
    await onLogin(loginForm);
  };

  const submitRegister = async (event) => {
    event.preventDefault();
    await onRegister(registerForm);
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0b1220] text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(255,194,102,0.22),_transparent_28%),radial-gradient(circle_at_bottom_right,_rgba(56,189,248,0.24),_transparent_30%),linear-gradient(135deg,_#0f172a_0%,_#111827_48%,_#020617_100%)]" />
      <div className="absolute inset-x-8 top-8 h-40 rounded-full bg-amber-300/15 blur-3xl sm:inset-x-24" />
      <div className="absolute inset-x-12 bottom-0 h-56 rounded-full bg-sky-400/15 blur-3xl sm:inset-x-40" />

      <main className="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col px-5 py-8 sm:px-8 lg:flex-row lg:items-center lg:gap-10 lg:px-10">
        <section className="flex-1 rounded-[2rem] border border-white/10 bg-white/6 p-6 shadow-2xl shadow-black/30 backdrop-blur-xl sm:p-8 lg:p-10">
          <span className="inline-flex rounded-full border border-amber-300/40 bg-amber-200/10 px-4 py-1 text-xs font-semibold uppercase tracking-[0.28em] text-amber-100">
            Orbit Tasks
          </span>
          <h1 className="mt-6 max-w-xl font-display text-4xl leading-tight sm:text-5xl">
            Turn your backend into a task workspace people actually want to open.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
            Sign in to manage tasks, move work across stages, and keep an eye on activity from one
            polished command center wired directly to your API.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {[
              ["Fast auth flow", "Register, log in, and stay signed in with your JWT."],
              ["Task board", "Create, update, filter, and complete work in seconds."],
              ["Admin insight", "Surface activity logs automatically for admin accounts."],
            ].map(([title, description]) => (
              <article
                key={title}
                className="rounded-3xl border border-white/10 bg-slate-950/35 p-4"
              >
                <p className="font-display text-lg text-white">{title}</p>
                <p className="mt-2 text-sm leading-6 text-slate-300">{description}</p>
              </article>
            ))}
          </div>

          <div className="mt-8 rounded-[1.75rem] border border-white/10 bg-slate-950/40 p-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm uppercase tracking-[0.26em] text-slate-400">{previewMode}</p>
                <p className="mt-2 font-display text-2xl">API target</p>
              </div>
              <div className="rounded-full border border-emerald-300/30 bg-emerald-300/15 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-emerald-100">
                Live-ready
              </div>
            </div>
            <div className="mt-4 rounded-2xl bg-black/25 px-4 py-3 font-mono text-sm text-sky-100">
              {API_URL}
            </div>
          </div>
        </section>

        <section className="mt-8 w-full max-w-xl rounded-[2rem] border border-white/10 bg-[#f7f4ec] p-5 text-slate-900 shadow-2xl shadow-black/30 sm:p-7 lg:mt-0">
          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-900/6 p-1">
            {[
              ["login", "Sign in"],
              ["register", "Create account"],
            ].map(([value, label]) => (
              <button
                key={value}
                className={`rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                  authMode === value
                    ? "bg-slate-950 text-white shadow-lg shadow-slate-900/15"
                    : "text-slate-600"
                }`}
                onClick={() => onModeChange(value)}
                type="button"
              >
                {label}
              </button>
            ))}
          </div>

          {error ? (
            <div className="mt-5 rounded-2xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          ) : null}

          {authMode === "login" ? (
            <form className="mt-6 space-y-4" onSubmit={submitLogin}>
              <Input
                label="Email"
                placeholder="you@example.com"
                type="email"
                value={loginForm.email}
                onChange={(value) => setLoginForm((current) => ({ ...current, email: value }))}
              />
              <Input
                label="Password"
                placeholder="At least 8 characters"
                type="password"
                value={loginForm.password}
                onChange={(value) =>
                  setLoginForm((current) => ({ ...current, password: value }))
                }
              />
              <button
                className="w-full rounded-2xl bg-slate-950 px-4 py-3 font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                disabled={busy}
                type="submit"
              >
                {busy ? "Signing in..." : "Enter workspace"}
              </button>
            </form>
          ) : (
            <form className="mt-6 space-y-4" onSubmit={submitRegister}>
              <Input
                label="Name"
                placeholder="Your full name"
                value={registerForm.name}
                onChange={(value) => setRegisterForm((current) => ({ ...current, name: value }))}
              />
              <Input
                label="Email"
                placeholder="you@example.com"
                type="email"
                value={registerForm.email}
                onChange={(value) => setRegisterForm((current) => ({ ...current, email: value }))}
              />
              <Input
                label="Password"
                placeholder="At least 8 characters"
                type="password"
                value={registerForm.password}
                onChange={(value) =>
                  setRegisterForm((current) => ({ ...current, password: value }))
                }
              />

              <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
                <label className="space-y-2">
                  <span className="text-sm font-medium text-slate-700">Role</span>
                  <select
                    className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-slate-950"
                    value={registerForm.role}
                    onChange={(event) =>
                      setRegisterForm((current) => ({ ...current, role: event.target.value }))
                    }
                  >
                    <option value="USER">User</option>
                    <option value="ADMIN">Admin</option>
                  </select>
                </label>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
                  Admin accounts require the backend admin secret.
                </div>
              </div>

              {registerForm.role === "ADMIN" ? (
                <Input
                  label="Admin Secret"
                  placeholder="Required for admin registration"
                  type="password"
                  value={registerForm.adminSecret}
                  onChange={(value) =>
                    setRegisterForm((current) => ({ ...current, adminSecret: value }))
                  }
                />
              ) : null}

              <button
                className="w-full rounded-2xl bg-gradient-to-r from-slate-950 to-slate-700 px-4 py-3 font-semibold text-white transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
                disabled={busy}
                type="submit"
              >
                {busy ? "Creating account..." : "Create workspace access"}
              </button>
            </form>
          )}
        </section>
      </main>
    </div>
  );
}

function Input({ label, onChange, value, ...props }) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <input
        className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-slate-950"
        onChange={(event) => onChange(event.target.value)}
        value={value}
        {...props}
      />
    </label>
  );
}
