# Running Moodchords from GitHub

| What you want | Where | Who gets it, and when |
|---|---|---|
| Add or change songs | `songs/` on github.com | Everyone, next time they open the app |
| Change the look or features | `web/`, with Claude | Everyone, by itself |
| New Android download | Actions → Release Android app | Only needed when `android/` changes |

## 1. Install it

**Android:** open [the latest release](https://github.com/neuashwin/moodchords/releases/latest) on the phone and tap
**Moodchords.apk**. Open it. Android asks once to allow installs from your browser: allow it, then tap **Install**.

**iPhone:** open https://neuashwin.github.io/moodchords/ in **Safari** → **Share** → **Add to Home Screen**.
(Apple doesn't allow installing app files from GitHub.)

## 2. Add songs

Follow [songs/README.md](songs/README.md). It works from the GitHub website, even on a phone.

## 3. Improve the app

1. Open this folder in Claude Code and say what you want, e.g. "make the play screen text bigger".
2. Look at it before publishing. Ask Claude to show it, or run this, then open http://localhost:8000:

   ```bash
   node tools/build-songs.mjs && python3 -m http.server --directory web 8000
   ```

3. When you like it, say "push it". GitHub runs the tests and publishes it in about 2 minutes.

## 4. Release a new Android APK (rarely)

The Android app opens the published web app, so songs and design changes reach it by themselves.
You only need a new APK if something in `android/` changes.

[Actions → Release Android app](https://github.com/neuashwin/moodchords/actions/workflows/android.yml) → **Run workflow** →
type a higher version, e.g. `1.1`. GitHub builds it, tries it on a virtual phone and publishes it.

## Keep the signing key safe

The folder `Android signing key/` is only on your Mac, never on GitHub. Copy it to a USB stick or a password manager.
If you lose it, people can't update their Android app: they'd have to uninstall it and lose the songs they added.
