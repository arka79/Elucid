import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Elucid — evidence before assumptions",
  description: "Turn a vague client message into an evidence-backed project brief.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
