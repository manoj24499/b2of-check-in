"use client";

import { useCallback, useEffect, useState } from "react";
import Buddy from "@/components/Buddy";
import Icon from "@/components/Icon";
import Brand from "./Brand";
import HomeScreen from "./HomeScreen";
import { kioskPost, TOKEN_KEY, type Action, type Child, type Parent, type Reply } from "./api";
import ChildrenStep from "./steps/ChildrenStep";
import NumberStep from "./steps/NumberStep";
import PairStep from "./steps/PairStep";
import ParentStep from "./steps/ParentStep";

const IDLE_RESET_MS = 60_000;
const DONE_RESET_MS = 6_000;
const STEPS = ["parent", "children", "mobile", "code"] as const;
/** What the colour panel says at each step. */
const PANEL = {
  parent: { label: "You", title: "Your\nname?" },
  children: { label: "Child", title: "Which\nchild?" },
  mobile: { label: "Mobile", title: "Your\nmobile?" },
  code: { label: "Code", title: "Secret\ncode" },
} as const;
type Step = "home" | (typeof STEPS)[number] | "done";

/** The parent's journey: home, name, children, mobile number, code. */
export default function KioskApp({ appName }: { appName: string }) {
  // undefined until the browser's storage has been read; null when not paired.
  const [token, setToken] = useState<string | null | undefined>(undefined);
  const [step, setStep] = useState<Step>("home");
  const [action, setAction] = useState<Action>("CHECK_IN");
  const [parent, setParent] = useState<Parent | null>(null);
  const [children, setChildren] = useState<Child[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [mobile, setMobile] = useState("");
  const [code, setCode] = useState("");
  const [otp, setOtp] = useState<{ id: string; testCode?: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reset = useCallback(() => {
    setStep("home");
    setParent(null);
    setChildren([]);
    setSelected([]);
    setMobile("");
    setCode("");
    setOtp(null);
    setError(null);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setToken(localStorage.getItem(TOKEN_KEY)), 0);
    return () => clearTimeout(t);
  }, []);

  // Clear a half-finished entry so the next parent never sees it.
  useEffect(() => {
    if (step === "home") return;
    let timer: ReturnType<typeof setTimeout>;
    const arm = () => {
      clearTimeout(timer);
      timer = setTimeout(reset, step === "done" ? DONE_RESET_MS : IDLE_RESET_MS);
    };
    arm();
    window.addEventListener("pointerdown", arm);
    window.addEventListener("keydown", arm);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pointerdown", arm);
      window.removeEventListener("keydown", arm);
    };
  }, [step, reset]);

  const post = useCallback(
    async <T,>(path: string, body: object): Promise<Reply<T>> => {
      const reply = await kioskPost<T>(path, token ?? null, body);
      if (!reply.ok && reply.status === 401) {
        localStorage.removeItem(TOKEN_KEY);
        setToken(null);
        reset();
      }
      return reply;
    },
    [token, reset],
  );

  async function run(work: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setError(null);
    await work();
    setBusy(false);
  }

  const chooseParent = (p: Parent) =>
    run(async () => {
      const reply = await post<{ children: Child[] }>("children", { parentId: p.id });
      if (!reply.ok) return setError(reply.error);
      const eligible = reply.data.children.filter((c) => c.present === (action === "CHECK_OUT"));
      setParent(p);
      setChildren(reply.data.children);
      setSelected(eligible.length === 1 ? [eligible[0].id] : []);
      setStep("children");
    });

  const sendCode = () =>
    run(async () => {
      const reply = await post<{ otpId: string; testCode?: string }>("send-otp", { parentId: parent?.id, childIds: selected, action, mobile });
      if (!reply.ok) return setError(reply.error);
      setOtp({ id: reply.data.otpId, testCode: reply.data.testCode });
      setCode("");
      setStep("code");
    });

  const verify = () =>
    run(async () => {
      const reply = await post("verify", { otpId: otp?.id, code });
      if (!reply.ok) {
        setCode("");
        return setError(reply.error);
      }
      setStep("done");
    });

  const arriving = action === "CHECK_IN";
  const verb = arriving ? "Check in" : "Check out";

  if (token === undefined) return null;
  if (token === null) return <PairStep appName={appName} onPaired={setToken} />;

  if (step === "home") {
    return (
      <HomeScreen
        appName={appName}
        onPick={(a) => {
          setAction(a);
          setStep("parent");
        }}
      />
    );
  }

  const header = (
    <header className="k-header">
      <Brand appName={appName} />
      {step !== "done" && (
        <button className="k-btn is-small" onClick={reset}>
          <Icon name="back" />
          Start again
        </button>
      )}
    </header>
  );

  if (step === "done") {
    const names = children.filter((c) => selected.includes(c.id)).map((c) => c.name);
    return (
      <main className={`k-screen ${arriving ? "is-arrive" : "is-leave"}`}>
        {header}
        <div className="k-done">
          <div className="k-confetti" aria-hidden="true">
            {Array.from({ length: 28 }, (_, i) => (
              <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `-${((i * 7) % 30) / 10}s` }} />
            ))}
          </div>
          <div className="k-done-top">
            <h1>
              Checked <span className="k-big">{arriving ? "IN" : "OUT"}</span>
            </h1>
            <div className="k-seal" aria-hidden="true">
              <i />
              <i />
              <span>
                <Icon name="check" size="1em" />
              </span>
            </div>
          </div>
          <div className="k-card">
            <Buddy size={88} />
            <div className="k-card-words" role="status">
              <p className="k-card-names">{names.join(", ")}</p>
              <p>{arriving ? "Have a brilliant day." : "See you next time."}</p>
            </div>
            <button className="k-btn is-main" onClick={reset}>
              All done
            </button>
            <div className="k-countdown" aria-hidden="true" />
          </div>
        </div>
      </main>
    );
  }

  const at = STEPS.indexOf(step);
  const hints = {
    parent: "Type the first letters and tap your name.",
    children: `Hi ${parent?.name ?? "there"}. Tap everyone ${arriving ? "staying today" : "coming home with you"}.`,
    mobile: "We will text you a code.",
    code: "Type the 6 numbers we sent to your phone.",
  };

  return (
    <main className={`k-screen ${arriving ? "is-arrive" : "is-leave"}`}>
      {header}
      <div className="k-flow">
        <div className="k-panel">
          <p className="k-verb">{verb}</p>
          <div key={step} className="k-ask">
            <Buddy size={116} />
            <h1>{PANEL[step].title}</h1>
            <svg className="k-swoosh" viewBox="0 0 180 14" fill="none" aria-hidden="true">
              <path pathLength={1} d="M3 11Q90 -2 177 7" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" />
            </svg>
            <p>{hints[step]}</p>
          </div>
          <ol className="k-steps" aria-label="Steps">
            {STEPS.map((s, i) => (
              <li key={s} className={i < at ? "is-past" : ""} aria-current={i === at ? "step" : undefined}>
                <i />
                {PANEL[s].label}
              </li>
            ))}
          </ol>
        </div>

        <div className="k-body">
          {error && (
            <p className="k-error" role="alert">
              <Icon name="alert" />
              {error}
            </p>
          )}
          {/* Keyed by step, so each screen slides in. */}
          <div key={step} className="k-step">
            {step === "parent" && <ParentStep post={post} busy={busy} onChoose={chooseParent} onError={setError} />}
            {step === "children" && (
              <ChildrenStep
                action={action}
                items={children}
                selected={selected}
                onToggle={(id) => setSelected((now) => (now.includes(id) ? now.filter((x) => x !== id) : [...now, id]))}
                onContinue={() => {
                  setError(null);
                  setStep("mobile");
                }}
              />
            )}
            {step === "mobile" && (
              <NumberStep label="Your mobile number" value={mobile} onChange={setMobile} maxLength={15} ready={mobile.length >= 8} busy={busy} submitLabel="Send code" onSubmit={sendCode} />
            )}
            {step === "code" && (
              <NumberStep
                label="6 digit code"
                note={otp?.testCode ? `Test mode, no text was sent. Code: ${otp.testCode}` : undefined}
                value={code}
                onChange={setCode}
                maxLength={6}
                ready={code.length === 6}
                busy={busy}
                submitLabel={verb}
                onSubmit={verify}
              />
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
