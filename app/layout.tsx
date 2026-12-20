import type { Metadata, Viewport } from "next";
import { EB_Garamond, Figtree } from "next/font/google";
import "./globals.css";
import "./cover.css";
import "./loading.css";

const garamond = EB_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-garamond",
  display: "swap",
});

const figtree = Figtree({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-figtree",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Elucid — evidence before assumptions",
  description: "Turn a vague client message into an evidence-backed project brief.",
};

export const viewport: Viewport = {
  themeColor: "#FFFFEB",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${garamond.variable} ${figtree.variable}`}>
      <head>
        {/* Preload so the custom cursors paint instantly on first hover. */}
        <link rel="preload" as="image" href="/cursor.png" />
        <link rel="preload" as="image" href="/cursor-hand.png" />
        <link rel="preload" as="image" href="/cursor-hand-active.png" />
      </head>
      <body>{children}</body>
    </html>
  );
}
