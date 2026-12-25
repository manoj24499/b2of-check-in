"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Icon from "@/components/Icon";
import { send } from "@/components/send";

export default function LoginForm({ appName }: { appName: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function signIn(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    const reply = await send("/api/admin/login", "POST", { email: form.get("email"), password: form.get("password") });
    if (reply.ok) return router.replace("/admin");
    setError(reply.error);
    setBusy(false);
  }

  return (
    <form className="a-panel a-form" onSubmit={signIn}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/b2of-logo.png" alt={appName} width={696} height={190} />
      <h1>Staff sign in</h1>
      <label>
        Email
        <input className="a-input" name="email" type="email" required autoComplete="username" />
      </label>
      <label>
        Password
        <input className="a-input" name="password" type="password" required autoComplete="current-password" />
      </label>
      {error && <p role="alert" style={{ color: "var(--bad)" }}>{error}</p>}
      <button className="a-btn main" disabled={busy}>
        <Icon name="login" /> Sign in
      </button>
    </form>
  );
}
