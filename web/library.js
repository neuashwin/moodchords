// The shared song library: song files in the repo's songs/ folder become songs.json
// (tools/build-songs.mjs), and the app keeps its own copy in step with that list.
import * as C from "./core.js";

const DIRECTIVE = /^\s*\{\s*([A-Za-z_]+)\s*(?::.*)?\}\s*$/;
const TITLE = new Set(["title", "t"]);
const NEW_SONG = new Set(["new_song", "ns"]);
const HEADER = new Set(["artist", "subtitle", "st", "key", "capo", "duration", "mood", "moods", "crowd", "crowds", "language", "lang"]);

/** One file can hold many songs: each {title: …} (or {new_song}) starts the next one. */
export function splitSongs(text) {
  const songs = [];
  let current = [], hasTitle = false;
  const flush = () => { if (current.some((l) => l.trim())) songs.push(current.join("\n").trim() + "\n"); };
  for (const line of text.replace(/^\uFEFF/, "").split(/\r\n|\r|\n/)) {
    const name = line.match(DIRECTIVE)?.[1].toLowerCase();
    if (NEW_SONG.has(name)) { flush(); current = []; hasTitle = false; continue; }
    if (TITLE.has(name)) {
      if (hasTitle) {
        // {artist:}, {key:}… written just above a title belong to that title's song.
        let cut = current.length;
        for (let i = current.length - 1; i >= 0; i--) {
          const above = current[i].match(DIRECTIVE)?.[1].toLowerCase();
          if (HEADER.has(above)) cut = i;
          else if (current[i].trim()) break;
        }
        const header = current.splice(cut);
        flush();
        current = header;
      }
      hasTitle = true;
    }
    current.push(line);
  }
  flush();
  return songs;
}

/** A song is recognised by title + artist, so its file can be renamed or moved. */
export function songId(source) {
  const p = C.parse(source);
  return `${C.normalizedName(p.title)}|${C.normalizedName(p.artist || "")}`;
}

export function hashText(text) {
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h * 33) ^ text.charCodeAt(i)) >>> 0;
  return h.toString(36) + "." + text.length.toString(36);
}

const isEdited = (song) => hashText(song.source) !== song.remote.hash;

/**
 * Brings db.songs in step with the shared list. Favourites, "ready" marks and speeds stay.
 * Songs edited on this phone are never overwritten or removed, and songs deleted on this
 * phone (db.hidden) don't come back. Returns what changed.
 */
export function applySync(db, remote, newId) {
  const result = { added: 0, updated: 0, removed: 0 };
  const hidden = new Set(db.hidden || []);
  const linked = new Map(db.songs.filter((s) => s.remote).map((s) => [s.remote.id, s]));
  const own = new Map(db.songs.filter((s) => !s.remote).map((s) => [C.duplicateKey(s.source), s]));
  const listed = new Set();
  for (const r of remote) {
    if (!r || typeof r.id !== "string" || typeof r.source !== "string" || !C.tryParse(r.source)) continue;
    if (listed.has(r.id)) continue;
    listed.add(r.id);
    if (hidden.has(r.id)) continue;
    const hash = hashText(r.source);
    const mine = linked.get(r.id);
    if (mine) {
      if (mine.remote.hash !== hash && !isEdited(mine)) {
        mine.source = r.source; mine.remote = { id: r.id, hash }; result.updated++;
      }
      continue;
    }
    const same = own.get(C.duplicateKey(r.source));
    if (same) { same.source = r.source; same.remote = { id: r.id, hash }; continue; }
    db.songs.push({ id: newId(), source: r.source, isFavorite: false, isReady: false, scrollSpeed: 1, createdAt: Date.now(), remote: { id: r.id, hash } });
    result.added++;
  }
  db.songs = db.songs.filter((s) => {
    if (!s.remote || listed.has(s.remote.id)) return true;
    if (isEdited(s)) { delete s.remote; return true; }
    result.removed++;
    return false;
  });
  return result;
}
