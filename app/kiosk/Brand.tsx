/** The B2OF logo, as supplied. It has a white background, so place it on white. */
export default function Brand({ appName }: { appName: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="k-logo" src="/b2of-logo.png" alt={appName} width={696} height={190} />;
}
