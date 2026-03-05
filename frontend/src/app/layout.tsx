import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

// ─── Global Font ─────────────────────────────────────────────────────────────
// To change the font, swap out "Inter" here and update the CSS variable name
// below. The variable --font-sans is referenced in tailwind.config.ts.
const fontSans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["300", "400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "FeMental - Mental Wellness for Students",
  description:
    "A hybrid digital-physical wellness ecosystem for university students in Sub-Saharan Africa to manage mental health proactively.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={fontSans.variable}>
      <body className="antialiased font-sans">{children}</body>
    </html>
  );
}
