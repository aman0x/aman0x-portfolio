import type { Metadata, Viewport } from "next";
import { Fraunces, JetBrains_Mono, Nunito } from "next/font/google";
import "./globals.css";

const nunito = Nunito({ variable: "--font-nunito", subsets: ["latin"], display: "swap" });
const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"], weight: ["700"], display: "swap" });
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"], display: "swap", preload: false });

const TITLE = "Aman Singh Chandel · Engineering Leader";
const DESCRIPTION =
  "Engineering leader, 12+ years, 2× VP Technology, teams to 40+. Data platforms, AI/ML, payments. Try live demos of what I built.";

export const metadata: Metadata = {
  metadataBase: new URL("https://aman0x.com"),
  title: { default: TITLE, template: "%s · aman0x" },
  description: DESCRIPTION,
  keywords: [
    "Aman Singh Chandel", "aman0x", "Engineering Leader", "VP Technology", "Staff Engineer",
    "Principal Engineer", "Data Platform", "MLOps", "AI agents", "React", "Next.js", "Python",
    "Django", "Kubernetes", "Delhi", "India",
  ],
  authors: [{ name: "Aman Singh Chandel", url: "https://aman0x.com" }],
  creator: "Aman Singh Chandel",
  alternates: { canonical: "/" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "https://aman0x.com",
    siteName: "aman0x",
    locale: "en_US",
    type: "profile",
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
};

export const viewport: Viewport = {
  themeColor: "#10153a",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${nunito.variable} ${fraunces.variable} ${jetbrains.variable}`}>
      <body className="min-h-dvh antialiased">{children}</body>
    </html>
  );
}
