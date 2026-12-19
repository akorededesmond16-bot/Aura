import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "AURA — Autonomous Intelligence",
  description: "A command centre for planning and supervising AI agents."
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
