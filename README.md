# Michi (道)

Michi, "the path": a Japanese study app with grammar lessons, reading, listening, speaking and WaniKani reviews in one place.

A personal, installable web app (PWA) for studying Japanese on phone and desktop:

- **Dashboard** with WaniKani lesson and review counts, 24-hour forecast, level progress and SRS stages
- **WaniKani lessons, reviews and extra study** through the WaniKani API v2 (your own token)
- **Grammar**: 11 lessons following the Basic Grammar unit of Tae Kim's guide, each with key points, many example sentences, a short reading, a quiz, and a link to the matching Cure Dolly video
- **Cumulative practice**: mixed practice, reading and listening only draw from lessons you've finished, so everything keeps building on what you know
- **Furigana that follows WaniKani**: furigana is hidden on kanji you've already learned
- **Listening** with your device's Japanese text-to-speech voice

## Install
Open the GitHub Pages URL, then:
- iPhone/iPad (Safari): Share → Add to Home Screen
- Android (Chrome): menu → Install app
- Windows: run Michi-Setup from the [latest release](https://github.com/joeljefferson2508-lab/Japanese-Study-App/releases/latest). Recordings, the speech checker, fonts and stroke order are built in
- Mac/Linux (Chrome or Edge): install icon in the address bar

On phones and other installs, the same files are saved by themselves the first time the app is open with a connection.

## WaniKani token
Settings → paste a personal access token from https://www.wanikani.com/settings/personal_access_tokens
(enable `assignments:start` and `reviews:create`). The token is stored only in your browser and sent only to api.wanikani.com. Never commit it.

## Credits
Grammar order and scope follow [Tae Kim's Guide to Learning Japanese](https://guidetojapanese.org/learn/) (CC BY-NC-SA 3.0); lesson text and exercises here are adapted for personal, non-commercial study and share the same license. Videos: Organic Japanese with Cure Dolly (linked, not copied). Not affiliated with WaniKani, Tae Kim or Cure Dolly.
