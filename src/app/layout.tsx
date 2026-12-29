import type { Metadata, Viewport } from "next";
import { EB_Garamond, Geist, Newsreader } from "next/font/google";
import "./globals.css";
import ClientProviders from "@/components/ClientProviders";
import { siteUrl, siteConfig } from "@/lib/site";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });

/** Large titles only, always italic. */
const garamond = EB_Garamond({ variable: "--font-garamond", subsets: ["latin"], style: "italic", preload: false });

/** Core Run's titles and the wedding invitation demo only. */
const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  style: ["normal", "italic"],
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: siteConfig.title,
    template: `%s · ${siteConfig.shortName}`,
  },
  description: siteConfig.description,
  keywords: [...siteConfig.keywords],
  authors: [{ name: siteConfig.name, url: siteUrl }],
  creator: siteConfig.name,
  publisher: siteConfig.name,
  applicationName: siteConfig.name,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: siteConfig.locale,
    url: siteUrl,
    siteName: siteConfig.name,
    title: siteConfig.title,
    description: siteConfig.description,
    // og image, dimensions, and alt are auto-injected from app/opengraph-image.png
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.title,
    description: siteConfig.description,
    creator: siteConfig.twitterHandle,
    // twitter image is auto-injected from app/twitter-image.png
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  category: "technology",
  icons: {
    icon: [
      { url: "/light-favicon.svg", media: "(prefers-color-scheme: light)" },
      { url: "/dark-favicon.svg", media: "(prefers-color-scheme: dark)" },
    ],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      // The mode script below sets data-mode before React hydrates.
      suppressHydrationWarning
      className={`${geist.variable} ${garamond.variable} ${newsreader.variable} h-full antialiased`}
    >
      <head>
        {/* Set day or night before first paint: the saved choice, else the system preference.
            A plain inline script: next/script's beforeInteractive only runs once Next boots. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var m=localStorage.getItem("portfolio-mode");if(m!=="day"&&m!=="night")m=matchMedia("(prefers-color-scheme: dark)").matches?"night":"day";document.documentElement.setAttribute("data-mode",m)}catch(e){document.documentElement.setAttribute("data-mode","day")}`,
          }}
        />
      </head>
      <body className="h-full">
        <ClientProviders>{children}</ClientProviders>
      </body>
    </html>
  );
}
