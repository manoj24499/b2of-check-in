"use client";

import { useEffect, type RefObject } from "react";
import { gsap } from "gsap";
import { DOOR_X } from "./scene";

/** The road runs past both edges of the drawing, so vehicles come and go out of sight. */
const FROM = -160;
const TO = 1190;
/** Where the near lane waits, at the bus stop just past the school door, and for how long. */
const STOP_AT = 660;
const WAIT = 1;

/** How fast a child walks, in drawing units a second. */
const PACE = 24;

/** Clouds drifting, students going into school, and traffic that stops and drives on. */
export function useSceneMotion(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!root.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Every screen reads the same clock, so nothing jumps back when the parent moves to the next step.
    const now = performance.now() / 1000;

    // Tablets and phones draw more slowly, so they get about half the children and passing traffic.
    const lite = window.matchMedia("(pointer: coarse)").matches;
    /** The ones to animate; on a tablet, every second one is taken off the street. */
    const some = (selector: string) =>
      gsap.utils.toArray<SVGGElement>(selector).filter((part, i) => {
        const keep = !lite || i % 2 === 0;
        if (!keep) part.style.display = "none";
        return keep;
      });

    const context = gsap.context(() => {
      gsap.utils.toArray<SVGGElement>(".cloud").forEach((cloud) => {
        const seconds = Number(cloud.dataset.seconds);
        const loop = gsap.fromTo(cloud, { x: -420 }, { x: 1300, duration: seconds, ease: "none", repeat: -1 });
        loop.totalTime(now + ((Number(cloud.dataset.x) + 420) / 1720) * seconds);
      });

      some(".student").forEach((student) => {
        const from = Number(student.dataset.from);
        const walking = Math.abs(DOOR_X - from) / PACE;
        // Read from its own attribute: once GSAP has moved the child, it rewrites the transform.
        const pavement = Number(student.dataset.y);
        const loop = gsap.timeline({ repeat: -1, repeatDelay: 2 });
        // Along the pavement, then up the step and through the door, getting smaller as they go in.
        // They start out of sight past the edge, so there is nothing to fade in.
        loop.set(student, { x: from, y: pavement, scale: 1, opacity: 1 });
        loop.fromTo(student, { x: from }, { x: DOOR_X, duration: walking, ease: "none", immediateRender: false }, 0);
        loop.to(student, { y: pavement - 9, scale: 0.78, duration: 1.3, ease: "none" });
        loop.to(student, { opacity: 0, duration: 0.5 }, "-=0.5");
        loop.totalTime(now + Number(student.dataset.offset) * loop.duration());

        // One stride: the leg swings forward with the knee bent, then carries the weight back. The other side, and the
        // arms, are half a stride apart.
        const part = (name: string) => student.querySelector(`.${name}`)!;
        const HALF = 0.36;
        const pivot = { svgOrigin: "0 0" };
        (["a", "b"] as const).forEach((side, i) => {
          const stride = gsap.timeline({ repeat: -1, defaults: { ease: "sine.inOut", duration: HALF } });
          stride.fromTo(part(`thigh.${side}`), { rotation: 24, ...pivot }, { rotation: -24, ...pivot });
          stride.fromTo(part(`shin.${side}`), { rotation: 6, ...pivot }, { rotation: 52, ...pivot, duration: HALF / 2 }, 0);
          stride.to(part(`shin.${side}`), { rotation: 2, ...pivot, duration: HALF / 2 }, HALF / 2);
          stride.to(part(`thigh.${side}`), { rotation: 24, ...pivot }, HALF);
          stride.to(part(`shin.${side}`), { rotation: 6, ...pivot }, HALF);
          stride.fromTo(part(`arm.${side}`), { rotation: -22, ...pivot }, { rotation: 20, ...pivot }, 0);
          stride.to(part(`arm.${side}`), { rotation: -22, ...pivot }, HALF);
          stride.totalTime(i * HALF);
        });
        // The body rises a little as each leg passes underneath.
        gsap.fromTo(part("bob"), { y: 0 }, { y: -1, duration: HALF / 2, ease: "sine.inOut", yoyo: true, repeat: -1 });
      });

      // Both vehicles that stop at the school stay.
      [...some('.car[data-lane="pass"]'), ...gsap.utils.toArray<SVGGElement>('.car[data-lane="stop"]')].forEach((car) => {
        const wheels = car.querySelectorAll(".wheel-hub");
        const loop = gsap.timeline({ repeat: -1 });
        // One leg of the road, with the wheels turning as far as the ground covered.
        const drive = (from: number, to: number, duration: number, ease: string) => {
          loop.fromTo(car, { x: from }, { x: to, duration, ease, immediateRender: false });
          loop.fromTo(wheels, { rotation: 0 }, { rotation: (Math.abs(to - from) / 10) * 57.3, svgOrigin: "0 0", duration, ease, immediateRender: false }, "<");
        };
        // Vehicles sharing a lane run the same loop, spaced apart, so they can never run into each other.
        if (car.dataset.lane === "stop") {
          drive(FROM, STOP_AT, 6.5, "power1.out");
          loop.to({}, { duration: WAIT });
          drive(STOP_AT, TO, 6, "power1.in");
        } else {
          drive(TO, FROM, 11, "none");
        }
        loop.totalTime(now + Number(car.dataset.offset) * loop.duration());
      });
    }, root);

    return () => context.revert();
  }, [root]);
}
