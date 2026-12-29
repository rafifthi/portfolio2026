// Copies the Rive runtime's wasm next to the .riv files, so the site serves it
// itself instead of fetching it from a public CDN. Runs before dev and build;
// the copy always matches the installed @rive-app/canvas version.
import { copyFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const source = join(dirname(require.resolve("@rive-app/canvas")), "rive.wasm");
const target = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "rive");

mkdirSync(target, { recursive: true });
copyFileSync(source, join(target, "rive.wasm"));
