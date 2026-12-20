import type { Metadata } from "next";
import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import "./globals.css";
import JsonLd from "@/components/JsonLd";
import { getSiteUrl } from "@/lib/site";
import { organizationJsonLd, webSiteJsonLd } from "@/lib/structured-data";

const dmSans = DM_Sans({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-cormorant",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: "Vesna - Curated Living by Victory Ebenezer",
  description: "A curated collection of exceptional products across tech, audio, lifestyle, workspace, and travel. Each item personally selected by Victory Ebenezer.",
  keywords: ["curated", "lifestyle", "products", "Victory Ebenezer", "Vesna"],
  authors: [{ name: "Victory Ebenezer" }],
  openGraph: {
    title: "Vesna - Curated Living",
    description: "Objects with purpose. Stories worth telling.",
    type: "website",
    locale: "en_US",
  },
  twitter: { card: "summary_large_image" },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Vesna",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#10382d",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const siteUrl = (getSiteUrl() ?? new URL("https://vesna-seven.vercel.app")).toString();
  return (
    <html lang="en" className="dark">
      <body
        className={`${dmSans.variable} ${cormorant.variable} antialiased`}
      >
        <JsonLd data={[organizationJsonLd(siteUrl), webSiteJsonLd(siteUrl)]} />
        {children}
      </body>
    </html>
  );
}
