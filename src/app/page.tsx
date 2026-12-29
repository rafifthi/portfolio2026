import HomeClient from "./HomeClient";
import { connection } from "next/server";
import type { AboutData, MusicData, NetflixTitleData, NoteData, WifeData } from "@/lib/cms";
import { hasCaseAccess } from "@/lib/case-access";
import { caseShortcuts, shelfGroups } from "@/lib/desk";
import { getPortfolio, getPublished } from "@/lib/public-content";

export default async function Home() {
  // DATABASE_URL and published CMS content must be resolved at request time.
  // Otherwise a build without runtime env can permanently prerender an empty canvas.
  await connection();

  const [unlocked, portfolio, noteEntries, aboutEntries, wifeEntries, netflixEntries, musicEntries] = await Promise.all([
    hasCaseAccess(),
    getPortfolio(),
    getPublished<NoteData>("notes"),
    getPublished<AboutData>("about"),
    getPublished<WifeData>("wife"),
    getPublished<NetflixTitleData>("netflix"),
    getPublished<MusicData>("music"),
  ]);

  // Of a locked case only the name, icon and address leave the server.
  const caseGroups = unlocked ? shelfGroups(portfolio) : null;

  return (
    <HomeClient
      caseGroups={caseGroups}
      cases={caseShortcuts(portfolio)}
      initialNoteEntries={noteEntries}
      initialAboutEntry={aboutEntries[0] ?? null}
      initialWifeEntry={wifeEntries[0] ?? null}
      initialNetflixEntries={netflixEntries}
      initialMusicEntries={musicEntries}
    />
  );
}
