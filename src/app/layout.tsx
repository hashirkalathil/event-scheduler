import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Fraunces, Inter, Noto_Sans_Malayalam } from "next/font/google";
import { Offline } from "@/components/offline";
import { site } from "@/lib/site";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces" });
const malayalam = Noto_Sans_Malayalam({ subsets: ["malayalam"], variable: "--font-malayalam" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} · ${site.tagline}`, template: `%s · ${site.name}` },
  description: site.description,
  applicationName: site.name,
  openGraph: { type: "website", siteName: site.name, locale: "en_IN", title: site.name, description: site.description, url: "/" },
  twitter: { card: "summary_large_image", title: site.name, description: site.description },
  appleWebApp: { title: "Scheduler", statusBarStyle: "default" },
};

export const viewport: Viewport = { themeColor: "#2b1f1a" };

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
