"use client";

import { useEffect, type RefObject } from "react";
import { gsap } from "gsap";
import { DOOR_X } from "./scene";

/** The road runs past both edges of the drawing, so vehicles come and go out of sight. */
const FROM = -160;
const TO = 1180;
/** Where the near lane waits, at the bus stop just past the school door, and for how long. */
const STOP_AT = 680;
const WAIT = 1;

/** How fast a child walks, in drawing units a second. */
const PACE = 24;

/** Clouds drifting, the balloon floating, students going into school, and traffic that stops and drives on. */
export function useSceneMotion(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!root.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Every screen reads the same clock, so nothing jumps back when the parent moves to the next step.
    const now = performance.now() / 1000;

    const context = gsap.context(() => {
      gsap.utils.toArray<SVGGElement>(".cloud").forEach((cloud) => {
        const seconds = Number(cloud.dataset.seconds);
        const loop = gsap.fromTo(cloud, { x: -420 }, { x: 1300, duration: seconds, ease: "none", repeat: -1 });
        loop.totalTime(now + ((Number(cloud.dataset.x) + 420) / 1720) * seconds);
      });

      gsap.to(".balloon-body", { y: -14, duration: 3.6, ease: "sine.inOut", yoyo: true, repeat: -1 });
      gsap.to(".balloon-body", { x: 16, rotation: 4, transformOrigin: "50% 20%", duration: 5.3, ease: "sine.inOut", yoyo: true, repeat: -1 });
      gsap.to(".flame", { scaleY: 1.6, scaleX: 1.2, transformOrigin: "50% 0%", duration: 0.18, ease: "none", yoyo: true, repeat: -1 });

      gsap.utils.toArray<SVGGElement>(".student").forEach((student) => {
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

        // Arms and legs swing opposite each other for as long as the child is walking.
        const limbs = (kind: string, side: string) => student.querySelectorAll(`.${kind}.${side}`);
        const step = (targets: NodeListOf<Element>, angle: number) =>
          gsap.fromTo(targets, { rotation: angle, svgOrigin: "0 0" }, { rotation: -angle, svgOrigin: "0 0", duration: 0.36, ease: "sine.inOut", yoyo: true, repeat: -1 });
        step(limbs("leg", "a"), 28);
        step(limbs("leg", "b"), -28);
        step(limbs("arm", "a"), -26);
        step(limbs("arm", "b"), 26);
      });

      gsap.utils.toArray<SVGGElement>(".car").forEach((car) => {
        const wheels = car.querySelectorAll(".wheel-hub");
        const loop = gsap.timeline({ repeat: -1 });
        // One leg of the road, with the wheels turning as far as the ground covered.
        const drive = (from: number, to: number, duration: number, ease: string) => {
          loop.fromTo(car, { x: from }, { x: to, duration, ease, immediateRender: false });
          loop.fromTo(wheels, { rotation: 0 }, { rotation: (Math.abs(to - from) / 10) * 57.3, transformOrigin: "50% 50%", duration, ease, immediateRender: false }, "<");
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
