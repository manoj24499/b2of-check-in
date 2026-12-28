"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FRIENDS, GROUND } from "@/components/adminArt";
import Face from "@/components/Face";
import Icon from "@/components/Icon";
import Lockup from "@/components/Lockup";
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
    <>
      <section className="a-signin">
        <Lockup appName={appName} />
        <form className="rise" onSubmit={signIn}>
          <Face index={0} size={68} />
          <h1 className="d">Hello again!</h1>
          <p className="a-muted">Sign in with your B2OF staff email.</p>
          <label>
            Email
            <input className="a-input" name="email" type="email" required autoComplete="username" placeholder="name@b2of.com" />
          </label>
          <label>
            Password
            <input className="a-input" name="password" type="password" required autoComplete="current-password" placeholder="Your password" />
          </label>
          {error && (
            <p className="a-error" role="alert">
              {error}
            </p>
          )}
          <button className="a-btn main a-go" disabled={busy}>
            <Icon name="login" size={18} /> Sign in
          </button>
        </form>
        <p className="a-internal">
          <Icon name="shield" size={15} /> Staff only
        </p>
      </section>
      {/* Words, friends and ground each get their own space, so the picture never covers the text. */}
      <section className="a-hero">
        <div className="a-hero-text">
          <h2 className="d">
            Every little star,
            <br />
            safe and sound.
          </h2>
          <p>See who is in, who went home and who picked them up.</p>
        </div>
        <svg className="a-friends" viewBox="40 190 580 460" aria-hidden="true" dangerouslySetInnerHTML={{ __html: FRIENDS }} />
        <svg className="a-ground" viewBox="0 600 650 160" preserveAspectRatio="xMidYMax meet" aria-hidden="true" dangerouslySetInnerHTML={{ __html: GROUND }} />
      </section>
    </>
  );
}
