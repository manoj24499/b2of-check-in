import { WORDMARK } from "./drawings";

/** Trawos and B2OF side by side. The B2OF file has a white background, so keep this on a light surface. */
export default function Lockup({ appName }: { appName: string }) {
  return (
    <span className="lockup">
      <span className="lockup-trawos" dangerouslySetInnerHTML={{ __html: WORDMARK }} />
      <i aria-hidden="true" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/b2of-logo.png" alt={appName} width={696} height={190} />
    </span>
  );
}
