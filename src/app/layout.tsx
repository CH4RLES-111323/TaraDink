import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://taradink.pages.dev"),
  title: "TaraDink — Court-Side Pickleball Open Play & Live Scoring",
  description:
    "Check in at the court, pair 1v1 or 2v2, score live with 0-0-2 tracking, settle friendly bet ledgers, and share 9:16 story cards.",
  alternates: {
    canonical: "/",
  },
  manifest: "/manifest.webmanifest",
  openGraph: {
    title: "TaraDink",
    description:
      "Court-side open play, 0-0-2 live scoring, friendly bet ledgers, and IG/FB Story cards.",
    url: "https://taradink.pages.dev",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0F766E",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={plusJakarta.variable} suppressHydrationWarning>
      <body className="min-h-[100svh] bg-[var(--surface-canvas)] text-[var(--text-primary)]">
        <div className="mx-auto min-h-[100svh] w-full max-w-[430px] shadow-sm">
          {children}
        </div>
      </body>
    </html>
  );
}
