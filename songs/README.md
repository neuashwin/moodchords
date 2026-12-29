# Songs

Every song file in this folder shows up in the app by itself, a few minutes after you add it.

## Add songs

1. Open the language folder: [English](English), [Nepali](Nepali) or [Hindi](Hindi).
2. **Add file → Upload files**, drag your files in, then **Commit changes**.
3. Wait about 2 minutes. The app picks them up the next time it's opened.

To change a song, open its file, click the pencil, edit, and **Commit changes**.
To remove a song, delete its file.

## What a file looks like

A `.txt` file (`.cho` works too):

```
{title: Campfire Night}
{artist: Moodchords Sample}
{key: G}
{capo: 2}
{duration: 2:45}
{mood: Campfire, Jolly}
{crowd: Friends, Mixed}

[Verse 1]
G                 C          G
Sparks are rising up into the sky
```

- Chords can sit **on the line above** the words, as here, or in brackets: `[G]Sparks are rising [C]up`.
- Only `{title: …}` is needed. Without it, the file name is used (`Artist - Title.txt`).
- `{mood: …}` decides which mood tile the song appears under: Romantic, Dance, Jolly, Campfire,
  Sad, Devotional, Nostalgic, Party, Festival.
- `{crowd: …}`: Elders, Friends, Mixed, Kids. `{duration: …}` sets the auto-scroll speed.
- **Many songs in one file** works: start each with its own `{title: …}` line.

## Check that it worked

Open the [Actions tab](https://github.com/neuashwin/moodchords/actions). A green tick means it's published.
Click the run to see how many songs are in the app and which files need fixing.

## Only add songs you may share

This folder is public. Lyrics of most songs belong to someone, and publishing them without
permission can get the file, or this whole repo, taken down. Safe to add: your own songs,
traditional songs out of copyright, and songs you have permission for. For everything else, use
**+ → Import files** in the app, which keeps the song on your own phone only.
