import type { Metadata } from "next";
import { Lora, Source_Sans_3 } from "next/font/google";
import "./globals.css";
import { SpeedInsights } from "@vercel/speed-insights/next";

const sourceSans = Source_Sans_3({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const lora = Lora({
  variable: "--font-serif-custom",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "ShemIndex — Sacred Names & Scripture Ties",
    template: "%s — ShemIndex",
  },
  description:
    "Discover the meaning of biblical and LDS scripture names and find the passages where they appear.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${sourceSans.variable} ${lora.variable} h-full`}>
      <body className="min-h-full flex flex-col antialiased">
        {children}
        <SpeedInsights />
      </body>
    </html>
  );
}
