import HomeClient from "./HomeClient";
import { connection } from "next/server";
import type { AboutData, NetflixTitleData, NoteData, WifeData } from "@/lib/cms";
import { getPortfolio, getPublished } from "@/lib/public-content";

export default async function Home() {
  // DATABASE_URL and published CMS content must be resolved at request time.
  // Otherwise a build without runtime env can permanently prerender an empty canvas.
  await connection();

  const [portfolioEntries, noteEntries, aboutEntries, wifeEntries, netflixEntries] = await Promise.all([
    getPortfolio(),
    getPublished<NoteData>("notes"),
    getPublished<AboutData>("about"),
    getPublished<WifeData>("wife"),
    getPublished<NetflixTitleData>("netflix"),
  ]);

  return (
    <HomeClient
      initialPortfolioEntries={portfolioEntries}
      initialNoteEntries={noteEntries}
      initialAboutEntry={aboutEntries[0] ?? null}
      initialWifeEntry={wifeEntries[0] ?? null}
      initialNetflixEntries={netflixEntries}
    />
  );
}
