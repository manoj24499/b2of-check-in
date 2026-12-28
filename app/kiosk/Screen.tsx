import Art from "@/components/Art";
import { GROUND } from "@/components/drawings";
import Lockup from "@/components/Lockup";

type Props = {
  appName: string;
  /** Right-hand side of the header. */
  aside?: React.ReactNode;
  /** The animated sky behind the screen; without it the screen is a plain dotted page. */
  sky?: string;
  children: React.ReactNode;
};

/** The frame shared by every tablet screen: header, then the school-day scene behind the content. */
export default function Screen({ appName, aside, sky, children }: Props) {
  return (
    <main className={`k-screen ${sky ? "has-scene" : ""}`}>
      {sky && (
        <>
          <Art className="k-sky" html={`<svg viewBox="0 0 1024 768" preserveAspectRatio="xMidYMin meet">${sky}</svg>`} />
          <Art className="k-ground" html={`<svg viewBox="0 480 1024 288" preserveAspectRatio="xMidYMax slice">${GROUND}</svg>`} />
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
