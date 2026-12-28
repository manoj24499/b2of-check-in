"use client";

import { useRef } from "react";
import Art from "@/components/Art";
import Lockup from "@/components/Lockup";
import { BALLOON, CLOUDS, TOWN } from "@/components/scene";
import { useSceneMotion } from "@/components/useSceneMotion";

type Props = {
  appName: string;
  /** Right-hand side of the header. */
  aside?: React.ReactNode;
  /** The animated sky behind the screen; without it the screen is a plain dotted page. */
  sky?: string;
  /** The hot-air balloon floats on the home screen only. */
  balloon?: boolean;
  children: React.ReactNode;
};

/** The frame shared by every tablet screen: header, then the school-day scene behind the content. */
export default function Screen({ appName, aside, sky, balloon, children }: Props) {
  const root = useRef<HTMLElement>(null);
  useSceneMotion(root);
  return (
    <main ref={root} className={`k-screen ${sky ? "has-scene" : ""}`}>
      {sky && (
        <>
          <Art className="k-sky" html={`<svg viewBox="0 0 1024 768" preserveAspectRatio="xMidYMin meet">${CLOUDS}${sky}${balloon ? BALLOON : ""}</svg>`} />
          <Art className="k-ground" html={`<svg viewBox="0 480 1024 288" preserveAspectRatio="xMidYMax slice">${TOWN}</svg>`} />
        </>
      )}
      <header className="k-header">
        <Lockup appName={appName} />
        {aside}
      </header>
      {children}
    </main>
  );
}
