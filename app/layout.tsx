import type { Metadata, Viewport } from "next";
import { Montserrat } from "next/font/google";
import { APP_NAME } from "@/lib/config";
import "./theme.css";

// Montserrat matches the lettering in the logo.
const montserrat = Montserrat({ subsets: ["latin"], variable: "--font" });

export const metadata: Metadata = { title: { default: APP_NAME, template: `%s | ${APP_NAME}` } };
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={montserrat.variable}>
      <body>{children}</body>
    </html>
  );
}
