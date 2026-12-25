export const APP_NAME = process.env.APP_NAME || "B2OF";
export const TIMEZONE = process.env.APP_TIMEZONE || "Asia/Kolkata";

export function secret(): string {
  const value = process.env.AUTH_SECRET;
  if (!value) throw new Error("AUTH_SECRET is not set");
  return value;
}
