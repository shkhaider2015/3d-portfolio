import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { GoogleTagManager } from "@/components/GoogleTagManager";
import { contact } from "@/data/profile";
import { SITE_URL, seo } from "@/data/site";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const spaceGrotesk = Space_Grotesk({ variable: "--font-space-grotesk", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: seo.title,
  description: seo.description,
  keywords: seo.keywords,
  authors: [{ name: "Shakeel Haider", url: SITE_URL }],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: seo.siteName,
    title: seo.ogTitle,
    description: seo.ogDescription,
    locale: "en_PK",
    images: [seo.ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: seo.ogTitle,
    description: seo.ogDescription,
    site: contact.twitterHandle,
    creator: contact.twitterHandle,
    images: [seo.ogImage.url],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: seo.themeColor,
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable} antialiased`}>
      <body className="min-h-dvh">
        <noscript>
          <style>{".loader{display:none!important}"}</style>
        </noscript>
        {children}
        <GoogleTagManager />
      </body>
    </html>
  );
}
