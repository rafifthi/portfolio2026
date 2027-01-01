#!/usr/bin/env node

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { neon } from "@neondatabase/serverless";

// The records and playlists that were fixed in the code, as they stood when version 6 was written.
const music = [
  ["album", 796709191, "Nurture", "Porter Robinson"],
  ["album", 163994622, "Renaissance Boy", "Galimatias"],
  ["album", 6575789, "Random Access Memories", "Daft Punk"],
  ["album", 356437407, "Actual Life 3", "Fred again.."],
  ["album", 95829942, "My Dear Melancholy,", "The Weeknd"],
  ["album", 796708851, "Blue", "Galdive"],
  ["album", 118560252, "Good Faith", "Madeon"],
  ["album", 545873632, "boy.", "offonoff"],
  ["album", 458874495, "Hi This Is Flume", "Flume"],
  ["album", 8198764, "Worlds", "Porter Robinson"],
  ["playlist", 15289137063, "cherished music"],
  ["playlist", 15289126743, "19 Jul '25"],
  ["playlist", 15289160423, "fip the car DJ"],
];

/** What the cherished list holds from version 7 on, the same songs the site falls back to. */
const cherished = JSON.parse(readFileSync(new URL("../src/lib/cherished-songs.json", import.meta.url), "utf8"));

const duration = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

/** A list's songs from Deezer, in the shape of MusicData (src/lib/cms.ts). */
async function fromDeezer({ kind, deezerId, artist }) {
  const found = await (await fetch(`https://api.deezer.com/${kind}/${deezerId}`, { signal: AbortSignal.timeout(10_000) })).json();
  if (found.error || !found.tracks?.data?.length) throw new Error(found.error?.message ?? "no songs");
  const album = kind === "album" ? { title: found.title, cover_big: found.cover_big } : null;
  const songs = found.tracks.data.map((track) => ({
    deezerId: track.id,
    title: track.title_short || track.title,
    artist: track.artist?.name ?? "",
    album: (album ?? track.album)?.title,
    cover: (album ?? track.album)?.cover_big,
    duration: duration(track.duration),
  }));
  if (!album) return { songs };
  return { songs, artist: artist || found.artist?.name, genre: found.genres?.data?.[0]?.name ?? "", year: (found.release_date ?? "").slice(0, 4), cover: found.cover_big };
}

const quote = (value) => `'${String(value).replaceAll("'", "''")}'`;

const migrations = [
  {
    version: 1,
    name: "create-cms-entries",
    statements: [
      `CREATE TABLE IF NOT EXISTS cms_entries (
        id text PRIMARY KEY,
        type text NOT NULL CHECK (type IN ('gallery', 'notes', 'portfolio')),
        slug text NOT NULL,
        title text NOT NULL,
        status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
        sort_order integer NOT NULL DEFAULT 0,
        data jsonb NOT NULL DEFAULT '{}'::jsonb,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now(),
        UNIQUE (type, slug)
      )`,
      `CREATE INDEX IF NOT EXISTS cms_entries_type_status_sort_idx
       ON cms_entries (type, status, sort_order, updated_at DESC)`,
    ],
  },
  {
    version: 2,
    name: "add-profile-entry-types",
    statements: [
      `ALTER TABLE cms_entries DROP CONSTRAINT IF EXISTS cms_entries_type_check`,
      `ALTER TABLE cms_entries ADD CONSTRAINT cms_entries_type_check
       CHECK (type IN ('gallery', 'notes', 'portfolio', 'about', 'wife'))`,
    ],
  },
  {
    version: 3,
    name: "seed-profile-entries",
    statements: [
      `INSERT INTO cms_entries (id, type, slug, title, status, sort_order, data)
       VALUES (
         'seed-about-about-rafif', 'about', 'about-rafif', 'Rafif Fathi Misbah', 'published', 0,
         $json$${JSON.stringify({
           title: "Rafif Fathi Misbah",
           subtitle: "Product Manager · Business Analyst",
           body: [
             "I'm a product manager who likes the messy middle — the gap between a fuzzy business problem and something a real person can click. I sit across product, business analysis, and product design, mostly in SME and retail.",
             "Day to day that means discovery, requirements, and the unglamorous backbone of shipping: backlogs, sprint planning, ticketing, QA. I map how a business actually works, then translate that into specs engineering can build without a séance.",
             "I'm also an early adopter of agentic AI for the product pipeline — Hermes Agent, Claude Code, and Codex are part of how I move fast now, not a gimmick for a slide. If there's a way to compress idea-to-MVP, I'm trying it.",
           ].join("\n\n"),
           tags: ["Product Discovery", "Business Analysis", "Product Design", "Agentic AI", "MVP"],
           photo: "",
           finderIcon: "",
           desktop: { label: "About Rafif", image: "", x: 44, y: 8, width: 150, icon: "UserRound", color: "#3b82f6" },
         })}$json$::jsonb
       ) ON CONFLICT (type, slug) DO NOTHING`,
      `INSERT INTO cms_entries (id, type, slug, title, status, sort_order, data)
       VALUES (
         'seed-wife-wife', 'wife', 'wife', 'Kanza', 'published', 0,
         $json$${JSON.stringify({
           name: "Kanza",
           description: "Someone I call it home. She is bright as the sun even on a Monday. I married her on 19 July 2025, which is still the best idea I've ever had — and I have a lot of ideas.",
           photo: "/images/kanza.JPG",
           finderIcon: "/images/kanza.JPG",
           desktop: { label: "wife", image: "/images/kanza.JPG", x: 28, y: 8, width: 140, icon: "Heart", color: "#ec4899" },
         })}$json$::jsonb
       ) ON CONFLICT (type, slug) DO NOTHING`,
    ],
  },
  {
    version: 4,
    name: "add-netflix-entry-type",
    statements: [
      `ALTER TABLE cms_entries DROP CONSTRAINT IF EXISTS cms_entries_type_check`,
      `ALTER TABLE cms_entries ADD CONSTRAINT cms_entries_type_check
       CHECK (type IN ('gallery', 'notes', 'portfolio', 'about', 'wife', 'netflix'))`,
    ],
  },
  {
    // Singleton "Desktop Layout" CMS module: desktop icon positions per
    // breakpoint, editable in /admin. The row itself is created by
    // `src/lib/desktop-layout-cms.ts` (coverage/backfill) — this migration only
    // teaches the table about the type.
    version: 5,
    name: "add-layout-entry-type",
    statements: [
      `ALTER TABLE cms_entries DROP CONSTRAINT IF EXISTS cms_entries_type_check`,
      `ALTER TABLE cms_entries ADD CONSTRAINT cms_entries_type_check
       CHECK (type IN ('gallery', 'notes', 'portfolio', 'about', 'wife', 'netflix', 'layout'))`,
    ],
  },
  {
    version: 6,
    name: "add-music-entry-type",
    statements: [
      `ALTER TABLE cms_entries DROP CONSTRAINT IF EXISTS cms_entries_type_check`,
      `ALTER TABLE cms_entries ADD CONSTRAINT cms_entries_type_check
       CHECK (type IN ('gallery', 'notes', 'portfolio', 'about', 'wife', 'netflix', 'layout', 'music'))`,
      `INSERT INTO cms_entries (id, type, slug, title, status, sort_order, data) VALUES
       ${music
         .map(([kind, deezerId, title, artist], index) => {
           const order = music.slice(0, index).filter(([other]) => other === kind).length;
           const slug = quote(`${kind}-${deezerId}`);
           return `(${quote(`seed-music-${kind}-${deezerId}`)}, 'music', ${slug}, ${quote(title)}, 'published', ${order}, ${quote(JSON.stringify({ kind, deezerId, artist }))}::jsonb)`;
         })
         .join(",\n       ")}
       ON CONFLICT (type, slug) DO NOTHING`,
    ],
  },
  {
    // Lists keep their own songs, so they are changed in /admin and no longer follow Deezer.
    version: 7,
    name: "store-music-songs",
    statements: async (sql) => {
      const rows = await sql`SELECT id, slug, title, data FROM cms_entries WHERE type = 'music' AND data->'songs' IS NULL`;
      const statements = [];
      for (const row of rows) {
        try {
          const own = row.slug === "playlist-15289137063" ? { songs: cherished, deezerId: 0 } : await fromDeezer(row.data);
          statements.push([`UPDATE cms_entries SET data = data || $1::jsonb, updated_at = now() WHERE id = $2`, [JSON.stringify(own), row.id]]);
        } catch (error) {
          // It goes on following Deezer until it is opened and saved in /admin.
          console.warn(`kept "${row.title}" on Deezer: ${error.message}`);
        }
      }
      return statements;
    },
  },
];

function loadEnvFile(name) {
  try {
    const text = readFileSync(resolve(process.cwd(), name), "utf8");
    for (const line of text.split("\n")) {
      const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
      if (!match) continue;
      const [, key, raw] = match;
      if (process.env[key] !== undefined) continue;
      process.env[key] = raw.replace(/^["']|["']$/g, "");
    }
  } catch {
    // Missing local env files are fine when DATABASE_URL is exported by the host.
  }
}

loadEnvFile(".env.local");
loadEnvFile(".env");

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set (checked env, .env.local, and .env).");
  process.exit(1);
}

const sql = neon(process.env.DATABASE_URL);

await sql`
  CREATE TABLE IF NOT EXISTS cms_schema_migrations (
    version integer PRIMARY KEY,
    name text NOT NULL,
    applied_at timestamptz NOT NULL DEFAULT now()
  )
`;

const appliedRows = await sql`SELECT version FROM cms_schema_migrations`;
const applied = new Set(appliedRows.map((row) => Number(row.version)));

for (const migration of migrations) {
  if (applied.has(migration.version)) {
    console.log(`already applied ${migration.version}: ${migration.name}`);
    continue;
  }

  const statements = typeof migration.statements === "function" ? await migration.statements(sql) : migration.statements;
  await sql.transaction((transaction) => [
    ...statements.map((statement) => (Array.isArray(statement) ? transaction.query(...statement) : transaction.query(statement))),
    transaction.query(
      "INSERT INTO cms_schema_migrations (version, name) VALUES ($1, $2)",
      [migration.version, migration.name]
    ),
  ]);
  console.log(`applied ${migration.version}: ${migration.name}`);
}

console.log("CMS schema is up to date.");
