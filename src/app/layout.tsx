import type { Metadata, Viewport } from "next";
import { Comic_Neue, Newsreader, Noto_Serif } from "next/font/google";
import "./globals.css";
import ClientProviders from "@/components/ClientProviders";
import { DitherFilters } from "@/components/term/Term";
import { siteUrl, siteConfig } from "@/lib/site";

// Titles (Helvetica Neue) and reading text (SF Pro) are system faces: see --font-title and --font-text in globals.css.


/** Manga's label lettering (clock, coordinates, file names, captions): a comic face. Retro Anime uses SF instead (see --font-label). */
const comicNeue = Comic_Neue({
  variable: "--font-comic",
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
});

/** Manga's headlines: a condensed, high-contrast serif in flat white, like a broadcast title card. */
const serifDisplay = Noto_Serif({
  variable: "--font-serif-display",
  subsets: ["latin"],
  axes: ["wdth"],
});

/** The data line under a title card (section index, file count, times). */
const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  style: ["normal", "italic"],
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
      className={`${comicNeue.variable} ${serifDisplay.variable} ${newsreader.variable} h-full antialiased`}
    >
      <head>
        {/* Paint the saved colour mode before first paint, so Retro Anime visitors never see a frame of ink.
            A saved "cel" (the earlier name) reads as "anime".
            A plain inline script: next/script's beforeInteractive only runs once Next boots. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{document.documentElement.setAttribute("data-mode",/^(anime|cel)$/.test(localStorage.getItem("portfolio-mode")||"")?"anime":"ink")}catch(e){}`,
          }}
        />
      </head>
      <body className="h-full">
        <DitherFilters />
        <ClientProviders>{children}</ClientProviders>
      </body>
    </html>
  );
}
