// Pure name helpers, safe to use in the browser.

/** "Priya Sharma" → "PS". */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/);
  return (words[0].charAt(0) + (words.length > 1 ? words[words.length - 1].charAt(0) : "")).toUpperCase();
}

export const firstName = (name: string) => name.trim().split(/\s+/)[0];
