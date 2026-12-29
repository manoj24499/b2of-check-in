"use client";

import { useRef } from "react";
import Art from "@/components/Art";
import Lockup from "@/components/Lockup";
import { SKY } from "@/components/kioskArt";
import { CLOUDS, TOWN, TRAFFIC } from "@/components/scene";
import { useKioskMotion } from "@/components/useKioskMotion";
import { useSceneMotion } from "@/components/useSceneMotion";

type Props = {
  appName: string;
  /** Right-hand side of the header. */
  aside?: React.ReactNode;
  /** The street behind the screen; without it the screen is a plain dotted page. */
  scene?: boolean;
  children: React.ReactNode;
};

/** The frame shared by every tablet screen: header, then the school-day scene behind the content. */
export default function Screen({ appName, aside, scene, children }: Props) {
  const root = useRef<HTMLElement>(null);
  useSceneMotion(root);
  useKioskMotion(root);
  return (
    <main ref={root} className={`k-screen ${scene ? "has-scene" : ""}`}>
      {scene && (
        <>
          <Art className="k-sky" html={`<svg viewBox="0 0 1024 768" preserveAspectRatio="xMidYMin meet">${SKY}</svg>`} />
          <Art className="k-sky k-moving" html={`<svg viewBox="0 0 1024 768" preserveAspectRatio="xMidYMin meet">${CLOUDS}</svg>`} />
          <Art className="k-ground" html={`<svg viewBox="0 480 1024 288" preserveAspectRatio="xMidYMax slice">${TOWN}</svg>`} />
          <Art className="k-ground k-moving" html={`<svg viewBox="0 480 1024 288" preserveAspectRatio="xMidYMax slice">${TRAFFIC}</svg>`} />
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
