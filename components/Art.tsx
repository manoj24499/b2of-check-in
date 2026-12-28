import { memo } from "react";

/**
 * Draws one of the static drawings in drawings.ts or scene.ts. Memoised, because drawing it again would replace the
 * parts that are being animated.
 */
function Art({ html, className }: { html: string; className?: string }) {
  return <div className={className} aria-hidden="true" dangerouslySetInnerHTML={{ __html: html }} />;
}

export default memo(Art);
