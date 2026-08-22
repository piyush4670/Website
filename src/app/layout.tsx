import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Providers } from "./providers";
import { Navbar } from "@/components/navigation/Navbar";
import { Footer } from "@/components/navigation/Footer";
import { CustomCursor } from "@/components/ui/CustomCursor";

// Self-hosted variable fonts (no external font requests at build/runtime).
const inter = localFont({
  src: "../fonts/inter-latin-wght-normal.woff2",
  variable: "--font-inter",
  display: "swap",
  weight: "100 900",
});

const spaceGrotesk = localFont({
  src: "../fonts/space-grotesk-latin-wght-normal.woff2",
  variable: "--font-space-grotesk",
  display: "swap",
  weight: "300 700",
});

const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "APEX Motors — The Future Has Arrived",
    template: "%s | APEX Motors",
  },
  description:
    "APEX Motors builds next-generation electric performance vehicles. Explore the range, configure your car in 3D, and book a test drive.",
  keywords: ["electric car", "EV", "performance", "3D configurator", "APEX"],
  openGraph: {
    title: "APEX Motors — The Future Has Arrived",
    description:
      "Next-generation electric performance vehicles. Configure yours in 3D.",
    url: appUrl,
    siteName: "APEX Motors",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "APEX Motors — The Future Has Arrived",
    description: "Next-generation electric performance vehicles.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#060709",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <body className="noise">
        <Providers>
          <CustomCursor />
          <Navbar />
          <main id="main">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
