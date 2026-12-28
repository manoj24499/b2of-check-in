"use client";

import { useCallback, useEffect, useState } from "react";
import Art from "@/components/Art";
import { SCENES } from "@/components/kioskArt";
import Icon from "@/components/Icon";
import { firstName, initials } from "@/lib/names";
import HomeScreen, { PAIRED } from "./HomeScreen";
import Screen from "./Screen";
import { kioskPost, TOKEN_KEY, type Action, type Child, type Parent, type Reply } from "./api";
import ChildrenStep from "./steps/ChildrenStep";
import ContactStep from "./steps/ContactStep";
import NumberStep from "./steps/NumberStep";
import PairStep from "./steps/PairStep";
import ParentStep from "./steps/ParentStep";

const IDLE_RESET_MS = 60_000;
const DONE_RESET_MS = 6_000;
const STEPS = ["parent", "children", "number", "code"] as const;
type Step = "home" | (typeof STEPS)[number] | "done";

/** The parent's journey: home, name, children, contact number, code. */
export default function KioskApp({ appName }: { appName: string }) {
  // undefined until the browser's storage has been read; null when not paired.
  const [token, setToken] = useState<string | null | undefined>(undefined);
  const [step, setStep] = useState<Step>("home");
  const [action, setAction] = useState<Action>("CHECK_IN");
  const [parent, setParent] = useState<Parent | null>(null);
  const [children, setChildren] = useState<Child[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [contactId, setContactId] = useState("");
  const [code, setCode] = useState("");
  const [otp, setOtp] = useState<{ id: string; testCode?: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [doneAt, setDoneAt] = useState("");
  const [error, setError] = useState<string | null>(null);

  const reset = useCallback(() => {
    setStep("home");
    setParent(null);
    setChildren([]);
    setSelected([]);
    setContactId("");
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

  /** One step back, for the header button and for the tablet's own back key. */
  const goBack = useCallback(() => {
    if (busy) return; // a reply on its way would move the screen forward again
    setError(null);
    if (step === "parent" || step === "done") return reset();
    if (step === "children") {
      setParent(null);
      setChildren([]);
      setSelected([]);
      return setStep("parent");
    }
    if (step === "number") return setStep("children");
    if (step === "code") {
      setCode("");
      setOtp(null);
      setStep("number");
    }
  }, [busy, step, reset]);

  // The tablet's back key must not leave the check-in page. A spare history entry catches it, and it is put back each
  // time. Browsers skip entries added before anyone has touched the page, so it is added on the first touch too.
  useEffect(() => {
    const guard = () => {
      if (!window.history.state?.kiosk) window.history.pushState({ kiosk: true }, "");
    };
    const onBack = () => {
      guard();
      goBack();
    };
    guard();
    window.addEventListener("pointerdown", guard);
    window.addEventListener("keydown", guard);
    window.addEventListener("popstate", onBack);
    return () => {
      window.removeEventListener("pointerdown", guard);
      window.removeEventListener("keydown", guard);
      window.removeEventListener("popstate", onBack);
    };
  }, [goBack]);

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
      const reply = await post<{ otpId: string; testCode?: string }>("send-otp", { parentId: parent?.id, childIds: selected, action, contactId });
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
      setDoneAt(new Date().toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }));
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

  // Only contacts saved for every child picked can receive the code.
  const picked = children.filter((c) => selected.includes(c.id));
  const contacts = (picked[0]?.contacts ?? []).filter((x) => picked.every((c) => c.contacts.some((y) => y.id === x.id)));
  const sentTo = contacts.find((x) => x.id === contactId);

  if (step === "done") {
    const names = picked.map((c) => c.name);
    const friendly = picked.map((c) => firstName(c.name)).join(" and ");
    return (
      <Screen key="done" appName={appName} aside={PAIRED} scene>
        <div className="k-done">
          <div className="k-seal" aria-hidden="true">
            <Icon name="check" size={54} />
          </div>
          <h1 className="d">
            {arriving ? "You're " : "Off you "}
            <span>{arriving ? "in!" : "go!"}</span>
          </h1>
          <p className="k-wish">{arriving ? `Have a brilliant day, ${friendly}!` : `See you next time, ${friendly}!`}</p>
          <div className="k-card" role="status">
            <span className="avatar" aria-hidden="true">
              {initials(names[0] ?? "?")}
            </span>
            <span className="k-row-name">
              {names.join(", ")}
              <small className="mono">
                {doneAt}, by {sentTo?.name ?? parent?.name}
              </small>
            </span>
            <Icon name="shield" size={26} />
          </div>
          <button className="k-btn is-small" onClick={reset}>
            Bye for now
          </button>
        </div>
      </Screen>
    );
  }

  const at = STEPS.indexOf(step);
  const panel = {
    parent: { title: "Who's at the door?", text: "Type a few letters, then tap your name." },
    children: {
      title: arriving ? "Who's joining the fun today?" : "Who's heading home today?",
      text: `Hi ${parent ? firstName(parent.name) : "there"}! Tap each superstar ${arriving ? "you're dropping off" : "coming home with you"}.`,
    },
    number: { title: "Where should the secret code fly?", text: "Pick a phone and we will zoom it over." },
    code: { title: "Pop in the secret code", text: `6 magic digits just landed on the number ending ${sentTo?.hint.slice(-4) ?? "you chose"}.` },
  }[step];

  return (
    <Screen
      appName={appName}
      key="steps"
      scene
      aside={
        <div className="k-nav">
          <button className="k-btn is-small" onClick={goBack} disabled={busy}>
            <Icon name="back" size={16} />
            Back
          </button>
          {step !== "parent" && (
            <button className="k-btn is-small k-restart" onClick={reset}>
              Start again
            </button>
          )}
        </div>
      }
    >
      <div className="k-flow">
        <div className="k-panel">
          <p className="k-eyebrow">{verb}</p>
          <h1 key={`title-${step}`} className="d">
            {panel.title}
          </h1>
          <p key={`text-${step}`} className="k-lead">
            {panel.text}
          </p>
          <Art key={step} className="k-scene" html={SCENES[at]} />
          <div className="k-progress">
            <div aria-hidden="true">
              {STEPS.map((s, i) => (
                <i key={s} className={i <= at ? "on" : ""} />
              ))}
            </div>
            <p className="mono">
              Step {at + 1} of {STEPS.length}
            </p>
          </div>
        </div>

        {/* Keyed by step, so each screen is new and animates in. */}
        <div key={step} className="k-body">
          {error && (
            <p className="k-error" role="alert">
              <Icon name="alert" />
              {error}
            </p>
          )}
          {step === "parent" && <ParentStep post={post} busy={busy} onChoose={chooseParent} onError={setError} />}
          {step === "children" && (
            <ChildrenStep
              action={action}
              items={children}
              selected={selected}
              onToggle={(id) => setSelected((now) => (now.includes(id) ? now.filter((x) => x !== id) : [...now, id]))}
              onContinue={() => {
                setError(null);
                setContactId(parent?.id ?? ""); // their own number to start with
                setStep("number");
              }}
            />
          )}
          {step === "number" && <ContactStep items={contacts} chosen={contactId} busy={busy} onChoose={setContactId} onSend={sendCode} />}
          {step === "code" && (
            <NumberStep
              note={otp?.testCode ? `Test mode, no text was sent. Code: ${otp.testCode}` : undefined}
              value={code}
              onChange={setCode}
              busy={busy}
              submitLabel={verb}
              onSubmit={verify}
            />
          )}
        </div>
      </div>
    </Screen>
  );
}
