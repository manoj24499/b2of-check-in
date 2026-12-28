import { BANNER } from "./adminArt";

/** The scenery banner at the top of each staff page. */
export default function PageTitle({ title, sub, children }: { title: string; sub: string; children?: React.ReactNode }) {
  return (
    <div className="a-title">
      <svg viewBox="0 0 988 138" preserveAspectRatio="xMaxYMax slice" aria-hidden="true" dangerouslySetInnerHTML={{ __html: BANNER }} />
      <div>
        <h1 className="d">{title}</h1>
        <p>{sub}</p>
      </div>
      {children}
    </div>
  );
}
