import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "$SMOL — Smol World",
  description: "The cutest meme coin in the multiverse. Explore the floating islands.",
  openGraph: {
    title: "$SMOL — Smol World",
    description: "The cutest meme coin in the multiverse. Explore the floating islands.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "$SMOL — Smol World",
    description: "The cutest meme coin in the multiverse. Explore the floating islands.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geist.variable} h-full antialiased`}>
      <body className="h-full overflow-hidden font-[family-name:var(--font-geist)]">
        {children}
      </body>
    </html>
  );
}
