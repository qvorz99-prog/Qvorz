import type { Metadata } from "next";
import { Assistant } from "next/font/google";
import "./globals.css";
import { SITE_URL } from "@/lib/seo";

const sans = Assistant({ subsets: ["latin"], variable: "--font-sans", display: "swap" });

const TITLE = "QVORZ | Natural Hair Oil in Pakistan";
const DESC =
  "Shop QVORZ hair oils online in Pakistan. Small-batch, no mineral oil. Cash on delivery and flat Rs 200 delivery to Lahore, Karachi, Islamabad and every other city.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: TITLE, template: "%s | QVORZ" },
  description: DESC,
  applicationName: "QVORZ",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "QVORZ",
    locale: "en_PK",
    title: TITLE,
    description: DESC,
    url: "/",
    images: [{ url: "/logo-full-dark.png", width: 466, height: 580, alt: "QVORZ hair oil" }],
  },
  twitter: { card: "summary", title: TITLE, description: DESC, images: ["/logo-full-dark.png"] },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  other: { "geo.region": "PK", "geo.placename": "Pakistan" },
};

const THEME_INIT = `try{var t=localStorage.getItem("qvorz-theme");var d=t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches;if(d)document.documentElement.classList.add("dark")}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-PK" className={sans.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
