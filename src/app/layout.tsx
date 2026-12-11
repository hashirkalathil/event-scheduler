import type { Metadata } from "next";
import { Suspense } from "react";
import { Fraunces, Inter, Noto_Sans_Malayalam } from "next/font/google";
import { Offline } from "@/components/offline";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces" });
const malayalam = Noto_Sans_Malayalam({ subsets: ["malayalam"], variable: "--font-malayalam" });

export const metadata: Metadata = { title: "Event Scheduler", description: "Your diary and schedule" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${fraunces.variable} ${malayalam.variable}`}>
      <body className="font-sans antialiased">
        <Suspense>
          <Offline />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
