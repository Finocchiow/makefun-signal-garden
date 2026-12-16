// Hand-in: copy game/ and screenshots/ to the output and write the dossier.
import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import { buildDossier } from "./vendor/makefun-game.ts";

const out = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const here = new URL(".", import.meta.url).pathname;
mkdirSync(out, { recursive: true });
cpSync(`${here}game`, `${out}/game`, { recursive: true });
cpSync(`${here}screenshots`, `${out}/screenshots`, { recursive: true });
const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(`${out}/dossier.json`, dossier);
console.log(`Signal Garden handed in: game, screenshots and dossier.json (${dossier.length} bytes) in ${out}`);
