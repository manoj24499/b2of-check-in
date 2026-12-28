/** Draws one of the static drawings in drawings.ts. */
export default function Art({ html, className }: { html: string; className?: string }) {
  return <div className={className} aria-hidden="true" dangerouslySetInnerHTML={{ __html: html }} />;
}
