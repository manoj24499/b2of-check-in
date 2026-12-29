"use client";

import { useLayoutEffect, type RefObject } from "react";
import { gsap } from "gsap";

type Entrance = [selector: string, from: gsap.TweenVars, delay: number, stagger?: number | gsap.StaggerVars];

/** How each part of a tablet screen arrives. */
const ENTRANCES: Entrance[] = [
  [".k-header", { yPercent: -100 }, 0],
  [".k-eyebrow", { x: -24, autoAlpha: 0 }, 0.05],
  [".k-line", { yPercent: 70, autoAlpha: 0 }, 0.12, 0.1],
  [".k-panel h1, .k-done h1", { y: 26, autoAlpha: 0 }, 0.1],
  [".k-lead, .k-wish", { y: 14, autoAlpha: 0 }, 0.28],
  [".k-choice", { y: 60, rotationX: -35, transformPerspective: 900, autoAlpha: 0 }, 0.2, 0.14],
  [".k-field", { scaleX: 0.85, autoAlpha: 0 }, 0.15],
  [".k-cards li", { y: 50, rotationY: -40, scale: 0.85, transformPerspective: 900, autoAlpha: 0 }, 0.12, 0.09],
  [".k-code span", { y: -18, autoAlpha: 0 }, 0.1, 0.05],
  [".k-pad button", { scale: 0.6, autoAlpha: 0 }, 0.12, { each: 0.035, grid: [4, 3], from: "start" }],
  [".k-main", { y: 30, autoAlpha: 0 }, 0.3],
  [".k-scene", { scale: 0.88, autoAlpha: 0 }, 0.15],
  [".k-error, .k-note, .k-hint", { y: -10, autoAlpha: 0 }, 0],
  [".k-seal", { scale: 0, rotation: -120 }, 0],
  [".k-card", { y: 40, autoAlpha: 0 }, 0.4],
  [".k-done .is-small", { autoAlpha: 0 }, 0.7],
  [".k-pair form", { y: 40, autoAlpha: 0 }, 0],
];

const CONFETTI = ["#f06400", "#3cb54a", "#3da9ef", "#ffc53d", "#c2417a"];

/** Everything matching `selector` in `node`, including the node itself. */
const within = (node: Element, selector: string) => [...(node.matches(selector) ? [node] : []), ...node.querySelectorAll(selector)];

/** Brings in whatever has just appeared inside `node`, and starts its drawings moving. */
function arrive(node: Element) {
  for (const [selector, from, delay, stagger] of ENTRANCES) {
    const found = within(node, selector);
    if (found.length) gsap.from(found, { ...from, delay, stagger, duration: 0.7, ease: selector === ".k-seal" ? "back.out(1.8)" : "power3.out", clearProps: "all" });
  }

  const loop = { repeat: -1, yoyo: true, ease: "sine.inOut" } as const;
  const move = (selector: string, run: (found: Element[]) => void) => {
    const found = within(node, selector);
    if (found.length) run(found);
  };
  // The sun, trees and flag sit in the still drawings, so moving them redraws those too: not on tablets and phones.
  const lite = window.matchMedia("(pointer: coarse)").matches;
  if (!lite) move(".rays", (el) => gsap.to(el, { rotation: 360, svgOrigin: "0 0", duration: 60, ease: "none", repeat: -1 }));
  if (!lite) move(".glow", (el) => gsap.to(el, { scale: 1.12, opacity: 0.8, svgOrigin: "0 0", duration: 3.5, ...loop }));
  move(".float", (el) => gsap.fromTo(el, { y: 4 }, { y: -7, duration: 2.6, ...loop }));
  move(".swing", (el) => gsap.fromTo(el, { rotation: -2.5 }, { rotation: 2.5, transformOrigin: "50% 0%", duration: 1.8, stagger: 0.4, ...loop }));
  move(".door", (el) => gsap.to(el, { scaleX: 0.34, skewY: -7, transformOrigin: "0% 100%", duration: 1.6, delay: 0.7, repeatDelay: 1.4, ...loop }));
  move(".ping", (el) => gsap.fromTo(el, { scale: 0.7, opacity: 0.8 }, { scale: 1.6, opacity: 0, transformOrigin: "50% 50%", duration: 2.4, ease: "power1.out", stagger: { each: 1.2, repeat: -1 } }));
  move(".dot", (el) => gsap.fromTo(el, { scale: 0, transformOrigin: "50% 50%" }, { scale: 1, duration: 0.25, delay: 0.8, stagger: 0.18, ease: "back.out(3)", repeat: -1, repeatDelay: 1.6 }));
  if (!lite) move(".sway", (el) => gsap.fromTo(el, { rotation: -3 }, { rotation: 3, transformOrigin: "50% 100%", duration: 3.2, stagger: 0.35, ...loop }));
  if (!lite) move(".flag", (el) => gsap.to(el, { skewY: 7, scaleX: 0.86, transformOrigin: "0% 50%", duration: 1.1, ...loop }));

  move(".k-done", ([done]) => celebrate(done as HTMLElement));
}

/** A burst of paper from the tick when a child is checked in or out. */
function celebrate(done: HTMLElement) {
  const seal = done.querySelector<HTMLElement>(".k-seal");
  if (!seal) return;
  const box = done.getBoundingClientRect();
  const mark = seal.getBoundingClientRect();
  for (let i = 0; i < 70; i++) {
    const bit = document.createElement("i");
    bit.className = "k-confetti";
    bit.style.background = CONFETTI[i % CONFETTI.length];
    done.appendChild(bit);
    const x = mark.left - box.left + mark.width / 2;
    const y = mark.top - box.top + mark.height / 2;
    const angle = gsap.utils.random(-Math.PI, 0);
    const reach = gsap.utils.random(90, 330);
    gsap
      .timeline({ delay: 0.25, onComplete: () => bit.remove() })
      .fromTo(bit, { x, y, autoAlpha: 1 }, { x: x + Math.cos(angle) * reach, y: y + Math.sin(angle) * reach, rotation: gsap.utils.random(-360, 360), rotationX: gsap.utils.random(0, 720), duration: 0.8, ease: "power3.out" })
      .to(bit, { y: `+=${gsap.utils.random(180, 380)}`, x: `+=${gsap.utils.random(-40, 40)}`, rotation: "+=240", rotationX: "+=540", autoAlpha: 0, duration: 1.8, ease: "power1.in" });
  }
  gsap.fromTo(seal, { boxShadow: "0 0 0 0 rgba(240,100,0,.45)" }, { boxShadow: "0 0 0 46px rgba(240,100,0,0)", duration: 1.6, delay: 0.5, repeat: 2, ease: "power2.out" });
}

/** Entrances, step changes and touch feedback for the tablet. Nothing moves if the device asks for less motion. */
export function useKioskMotion(root: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const screen = root.current;
    if (!screen || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const context = gsap.context(() => arrive(screen), screen);

    // React adds each step, search result and message later, so they are picked up as they appear.
    const watch = new MutationObserver((changes) => {
      context.add(() => {
        for (const change of changes) {
          const target = change.target as Element;
          if (change.type === "attributes") {
            if (target.getAttribute("aria-pressed") === "true") {
              gsap.fromTo(target.querySelector(".k-medal"), { rotationY: 0 }, { rotationY: 360, transformPerspective: 600, duration: 0.8, ease: "power2.inOut", clearProps: "all" });
              gsap.fromTo(target.querySelector(".k-pick-mark"), { scale: 0 }, { scale: 1, duration: 0.5, ease: "back.out(3)", clearProps: "all" });
            }
          } else if (target.matches(".k-code span")) {
            if (change.addedNodes.length) gsap.fromTo(target, { scale: 1.18 }, { scale: 1, duration: 0.35, ease: "back.out(3)", clearProps: "all" });
          } else {
            change.addedNodes.forEach((node) => {
              if (!(node instanceof Element) || node.matches(".k-confetti")) return;
              arrive(node);
              if (node.matches(".k-error")) gsap.fromTo(node, { x: -12 }, { x: 0, duration: 0.6, ease: "elastic.out(1.4, 0.25)" });
            });
          }
        }
      });
    });
    watch.observe(screen, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-pressed"] });

    // A button gives under the finger and springs back.
    let held: Element | null = null;
    const press = (e: PointerEvent) => {
      held = (e.target as Element).closest("button:not(:disabled)");
      if (held) context.add(() => gsap.to(held, { scale: 0.95, duration: 0.1, overwrite: "auto" }));
    };
    const release = () => {
      const button = held;
      held = null;
      if (button) context.add(() => gsap.to(button, { scale: 1, duration: 0.6, ease: "elastic.out(1, 0.4)", overwrite: "auto" }));
    };

    // With a mouse, the big cards lean towards the pointer.
    const hover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const lean = (card: HTMLElement, x: number, y: number) =>
      context.add(() => gsap.to(card, { rotationY: x * 10, rotationX: -y * 10, transformPerspective: 800, duration: 0.4, ease: "power2.out" }));
    const move = (e: PointerEvent) => {
      const card = (e.target as Element).closest<HTMLElement>(".k-choice, .k-pick:not(:disabled)");
      if (!card) return;
      const box = card.getBoundingClientRect();
      const x = (e.clientX - box.left) / box.width - 0.5;
      const y = (e.clientY - box.top) / box.height - 0.5;
      card.style.setProperty("--mx", `${(x + 0.5) * 100}%`);
      card.style.setProperty("--my", `${(y + 0.5) * 100}%`);
      lean(card, x, y);
    };
    const leave = (e: PointerEvent) => {
      const card = (e.target as Element).closest<HTMLElement>(".k-choice, .k-pick");
      if (card && !card.contains(e.relatedTarget as Node | null)) lean(card, 0, 0);
    };

    screen.addEventListener("pointerdown", press);
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    if (hover) {
      screen.addEventListener("pointermove", move);
      screen.addEventListener("pointerout", leave);
    }

    return () => {
      watch.disconnect();
      screen.removeEventListener("pointerdown", press);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
      screen.removeEventListener("pointermove", move);
      screen.removeEventListener("pointerout", leave);
      screen.querySelectorAll(".k-confetti").forEach((bit) => bit.remove());
      context.revert();
    };
  }, [root]);
}
