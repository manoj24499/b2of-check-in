"use client";

import { useEffect, useImperativeHandle, useRef, type Ref } from "react";
import { firstName } from "@/lib/names";
import type { Child } from "../api";
import type { KidsStage, PickedKid } from "./kids3d";

export type RunnersHandle = { /** Everyone picked runs off to the right, then `done` is called. */ runOff: (done: () => void) => void };

/**
 * A 3D child for each one picked (see kids3d.js). The drawing code is large, so it is fetched only when this step
 * opens; until it arrives, or on a device that cannot draw 3D, the step works without it.
 */
export default function Runners({ ref, items, selected }: { ref: Ref<RunnersHandle>; items: Child[]; selected: string[] }) {
  const host = useRef<HTMLDivElement>(null);
  const stage = useRef<KidsStage>(null);
  const picked = useRef<PickedKid[]>([]);

  useEffect(() => {
    let closed = false;
    import("./kids3d")
      .then(({ createStage }) => {
        if (closed) return;
        stage.current = createStage(host.current!);
        stage.current.select(picked.current);
      })
      .catch((error) => console.warn("The 3D children could not be shown.", error));
    return () => {
      closed = true;
      stage.current?.dispose();
      stage.current = null;
    };
  }, []);

  useEffect(() => {
    // A child's place in the list is kept, so that the name bubble has the same colour as their card.
    picked.current = items.flatMap((c, i) => (selected.includes(c.id) ? [{ id: c.id, name: firstName(c.name), avatar: c.avatar, colour: i % 6 }] : []));
    stage.current?.select(picked.current);
  }, [items, selected]);

  useImperativeHandle(ref, () => ({
    runOff(done) {
      if (stage.current) stage.current.runOff(done);
      else done();
    },
  }));

  return (
    <div className="k-stage" aria-hidden="true">
      <div ref={host} className="k-runners" />
    </div>
  );
}
