#!/usr/bin/env node
// Turns the song files in songs/ into one songs.json for the app.
//   node tools/build-songs.mjs [songs folder] [output file]
// GitHub runs this on every push. A file it can't read is reported and skipped,
// so one mistake never blocks the other songs.
import fs from "node:fs";
import path from "node:path";
import * as C from "../web/core.js";
import { splitSongs, songId } from "../web/library.js";

const root = process.argv[2] || "songs";
const out = process.argv[3] || "web/songs.json";
const problems = [], notes = [], songs = [], seen = new Map();

const files = fs.readdirSync(root, { recursive: true })
  .filter((f) => C.SONG_EXTENSIONS.includes(path.extname(f).slice(1).toLowerCase()) && !path.basename(f).startsWith("."))
  .sort((a, b) => a.localeCompare(b));

for (const file of files) {
  const full = path.join(root, file);
  const bytes = fs.readFileSync(full);
  let text = new TextDecoder("utf-8").decode(bytes);
  if (text.includes("\u0000")) text = new TextDecoder("utf-16le").decode(bytes);
  const parts = splitSongs(text);
  if (!parts.length) { problems.push([full, "The file is empty."]); continue; }
  for (let source of parts) {
    source = C.convertIfNeeded(source);
    if (parts.length === 1 && !C.fieldValue("title", source)) {
      // "Artist - Title.txt" or "Title.txt"
      const [a, ...rest] = path.basename(file, path.extname(file)).split(" - ");
      source = C.setField("title", rest.length ? rest.join(" - ") : a, source);
      if (rest.length && !C.fieldValue("artist", source)) source = C.setField("artist", a, source);
      notes.push([full, "No {title:} line, so the file name was used."]);
    }
    const language = file.split(path.sep).slice(0, -1).map(C.languageFromName).filter(Boolean).pop();
    if (language && !C.fieldValue("language", source)) source = C.setField("language", language, source);
    let song;
    try { song = C.parse(source); } catch (e) { problems.push([full, e.message]); continue; }
    const id = songId(source);
    if (seen.has(id)) { problems.push([full, `"${song.title}" is already in ${seen.get(id)}, so this copy was skipped.`]); continue; }
    seen.set(id, full);
    if (!song.moods.length) notes.push([full, `"${song.title}" has no {mood:}, so it won't show under any mood.`]);
    if (!song.duration) notes.push([full, `"${song.title}" has no {duration:}, so auto-scroll assumes 3:30.`]);
    songs.push({ id, source });
  }
}

fs.writeFileSync(out, JSON.stringify({ songs }));
console.log(`${songs.length} songs from ${files.length} files -> ${out}`);
const clean = (s) => String(s).replace(/[\r\n%]/g, " ");
for (const [f, m] of problems) console.log(process.env.GITHUB_ACTIONS ? `::warning file=${clean(f)}::${clean(m)}` : `SKIPPED ${f}: ${m}`);
for (const [f, m] of notes) console.log(`note: ${f}: ${m}`);
if (process.env.GITHUB_STEP_SUMMARY) {
  const list = (rows) => rows.map(([f, m]) => `- \`${f}\`: ${m}`).join("\n");
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,
    `## ${songs.length} songs are now in the app\n${problems.length ? `\n### Skipped (please fix)\n${list(problems)}\n` : ""}${notes.length ? `\n### Worth adding\n${list(notes)}\n` : ""}`);
}
