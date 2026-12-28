import type { Metadata, Viewport } from "next";
import { Geist_Mono, Inter, Inter_Tight } from "next/font/google";
import { APP_NAME } from "@/lib/config";
import "./theme.css";

// Trawos's faces: Inter for reading, Inter Tight for headlines, Geist Mono for small labels.
const sans = Inter({ subsets: ["latin"], variable: "--sans" });
const display = Inter_Tight({ subsets: ["latin"], variable: "--display" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--mono" });

export const metadata: Metadata = { title: { default: APP_NAME, template: `%s | ${APP_NAME}` } };
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${display.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
