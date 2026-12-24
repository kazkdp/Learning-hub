# VOICE.md – Ollie's voice and the new "Watch me"

For every AI working on an app that talks. Agreed with Kas on 22 Dec 2026.

## What was decided

- 🔒 **Ollie has one voice in every app:** Google Chirp 3 HD, `en-GB-Chirp3-HD-Iapetus` (male; Kas chose it). The Library books keep their own reader, and their single words live in `books/_words/`.
- 🔒 **A missing recording never stops an app going live.** The browser's voice says that line until someone records it. Note the line and carry on.
- **Record only what's new.** Whole lines, never sentences stitched from single words. Lines that many apps say are recorded once, for all of them.
- The old Gemini voice (Kore) in `kit/audio/` is on its way out: it costs money and some clips are cut in the wrong place. Don't record any more of it. Delete an old pack once no page loads it.

## You changed what an app says

1. Change the words in the app.
2. Run `node tools/check-voice.mjs` (`tools/check-all.mjs` does it too). It writes the lines it finds into `VOICE-TO-RECORD.md`.
3. It can't see words an app puts together as it runs. Add those to "Added by hand" in `VOICE-TO-RECORD.md`. No terminal, as in AI Studio? Add all of them by hand.
4. Publish as usual. Nothing has to be recorded first.

## Recording everything that's waiting (Claude, any chat in Kas's project)

1. `node tools/check-voice.mjs --add` puts the lines it found into the app's list in `tools/voice-lines/`. Add the ones noted by hand to the right list yourself: `tools/voice-lines/ollie.json` for lines many apps say, otherwise the app's own.
2. `GOOGLE_TTS_KEY=network NODE_USE_ENV_PROXY=1 node tools/bake-lines.mjs --all`. Only lines without a recording are made. `--again "The line."` with one list redoes a line that sounds wrong.
3. Run `node tools/check-voice.mjs` again, clear what you recorded from "Added by hand", listen or play the app through, and publish.

The key is a Google Cloud key that Kas saved in the project's cloud environment (website texttospeech.googleapis.com, header x-goog-api-key). It is added to the request by the network, so there is nothing to type, and it must never be written in a file or a chat. A million characters a month are free; the whole hub is about 200,000. "429 … quota" only means too fast: run the same command again, it keeps what it has.

## Moving an app to Ollie's voice

1. Make the app's list `tools/voice-lines/<page name>.json` (copy `tools/voice-lines/addition.json`): everything the app says that `tools/voice-lines/ollie.json` doesn't have. Its recordings go in the app's own folder, `<section>/<page name>/audio/`.
2. Mark the page `<html data-voice="ollie">` and load its folder with `Kit.loadVoicePack()`, as `maths/addition.html` does. Such a page no longer uses the old recordings.
3. Screen text with numbers in it (prices, times, sums) has too many versions to record. A small `words.js` in the app's folder turns each one into a short line for Ollie to say; the full text stays on the screen (examples: `maths/uk-coins/words.js`, `maths/time/words.js`).
4. Record, play it through, and bring the table below up to date.

## The new "Watch me"

The rules are in `RULES.md` §5. Whoever has the paper hand has the turn: the curtains close, Ollie does one example on a dimmed stage, and the hand then goes to the child. It is built once, in `kit/turn.js`; apps with `kit/coach.js` switch it on with `turn: { curtain, top }` in the app's own colours (example: `maths/addition.html`); apps with their own code use `Turn.show()` (example: `maths/place-value.html`, `DEMOS`, `runDemo`, `yourTurn`, `showMeAgain`).

- Ollie talks about himself ("I count the balls."), in short lines. Never "Tap…" or a question to the child while he has the hand.
- Add Ollie's "Show me again" too: `againButton(playScreen, showMeAgain)`. It is always the top left corner (`RULES.md` §5).
- The card says "Here's a new puzzle." and no more; its text is there to read.

## Where each app is

| App | New "Watch me" | Ollie's voice |
|---|---|---|
| Addition | yes | yes |
| Taking Away | yes | yes |
| More or Less | yes | yes |
| Place Value & Bar Models | yes | yes |
| Patterns | yes | yes |
| Tallies and Bar Charts | yes | yes |
| Calculator Studio | yes | yes |
| UK Coins & Shopping | yes | yes |
| Time Studio | yes | yes |
| Describing Studio | yes | yes |
| Reading Detective | no demo | yes |
| Sentence Studio | yes | not yet (Kas is holding its voice until the word bank has grown) |
| My Body | yes | yes (Reception to Year 6). Changed its words? Run `science/human-body/tests/voice-lines.cjs` to write the list again, then record |

Story Time reads its questions in the device's own voice: each new story brings new words. Solar System, Living Things and World Explorer are unfinished and still use the old recordings (`science/audio`, `geography/audio`).

## When the voice is late or the sound is asleep (22 Dec 2026)

`kit/kit.js` looks after this, so an app doesn't have to: it waits for the recordings to arrive, wakes the sound on every tap and when the child comes back to the page, starts a stuck sound again, and says the line in the device's voice if a recording hasn't come after 9 seconds.

An app that waits for a line to end (a demo) uses `Kit.speakThen(words, ms)`: `ms` is counted from when the line can be heard. Don't start a timer when the line is asked for, or the animation runs on in silence on a slow connection.

## Turning Ollie's voice off (24 Dec 2026)

Ask `Kit.voiceOn()`. Only an app's own Voice or Sound switch turns it off, by saving `Kit.setting('voice', false)`.
`readAloud` means one thing only: "read each question out by itself" (off unless a grown-up ticks it). Never use it
to decide whether Ollie talks: a box unticked in one app used to silence him in all of them.

