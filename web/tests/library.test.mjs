// Run with: node web/tests/library.test.mjs
import assert from "node:assert/strict";
import { splitSongs, songId, applySync } from "../library.js";
let n = 0;
const t = (name, fn) => { try { fn(); n++; } catch (e) { console.error("FAIL", name, e.message); process.exitCode = 1; } };
const S = (title, body = "[G]La la", artist = "Me") => `{title: ${title}}\n{artist: ${artist}}\n${body}\n`;
const R = (...sources) => sources.map((source) => ({ id: songId(source), source }));
let k = 0; const id = () => "n" + k++;
const fresh = (...sources) => { const db = { songs: [] }; applySync(db, R(...sources), id); return db; };

t("one song", () => assert.equal(splitSongs(S("A")).length, 1));
t("many songs in one file", () => assert.deepEqual(splitSongs(S("A") + "\n" + S("B") + S("C")).map(songId), ["a|me", "b|me", "c|me"]));
t("header above title stays with its song", () => {
  const [a, b] = splitSongs("{artist: X}\n{title: A}\n[G]La\n\n{artist: Y}\n{key: D}\n{title: B}\n[D]Da\n");
  assert.equal(songId(a), "a|x"); assert.equal(songId(b), "b|y"); assert.ok(b.includes("{key: D}")); assert.ok(!a.includes("{key: D}"));
});
t("new_song divider", () => assert.equal(splitSongs(S("A") + "{new_song}\n" + S("B")).length, 2));
t("empty file", () => assert.equal(splitSongs(" \n\n").length, 0));
t("windows line endings", () => assert.equal(splitSongs((S("A") + S("B")).replace(/\n/g, "\r\n")).length, 2));

t("adds, and a second sync changes nothing", () => {
  const db = fresh(S("A"), S("B")); assert.equal(db.songs.length, 2);
  assert.deepEqual(applySync(db, R(S("A"), S("B")), id), { added: 0, updated: 0, removed: 0 });
});
t("update keeps favourite, ready and speed", () => {
  const db = fresh(S("A")); Object.assign(db.songs[0], { isFavorite: true, isReady: true, scrollSpeed: 1.2 });
  assert.equal(applySync(db, R(S("A", "[C]New")), id).updated, 1);
  assert.ok(db.songs[0].source.includes("[C]New")); assert.ok(db.songs[0].isFavorite && db.songs[0].isReady); assert.equal(db.songs[0].scrollSpeed, 1.2);
});
t("edited songs are not overwritten, even twice", () => {
  const db = fresh(S("A")); db.songs[0].source = S("A", "[Em]Mine");
  applySync(db, R(S("A", "[C]New")), id); applySync(db, R(S("A", "[D]Newer")), id);
  assert.equal(db.songs.length, 1); assert.ok(db.songs[0].source.includes("[Em]Mine"));
});
t("removed from GitHub removes it, but keeps edited and own songs", () => {
  const db = fresh(S("A"), S("B")); db.songs[1].source = S("B", "[Em]Mine"); db.songs.push({ id: "own", source: S("Own") });
  assert.equal(applySync(db, [], id).removed, 1);
  assert.deepEqual(db.songs.map((s) => songId(s.source)), ["b|me", "own|me"]); assert.equal(db.songs[0].remote, undefined);
});
t("deleted on the phone stays deleted", () => {
  const db = fresh(S("A")); db.hidden = [db.songs[0].remote.id]; db.songs = [];
  assert.equal(applySync(db, R(S("A")), id).added, 0);
});
t("a song you already had is linked, not doubled", () => {
  const db = { songs: [{ id: "x", source: S("A"), isFavorite: true }] };
  applySync(db, R(S("A")), id); assert.equal(db.songs.length, 1); assert.ok(db.songs[0].remote && db.songs[0].isFavorite);
});
t("bad entries are ignored", () => {
  const db = { songs: [] }; applySync(db, [null, { id: 1 }, { id: "z", source: "no title" }], id); assert.equal(db.songs.length, 0);
});
console.log(`${n} passed`);
