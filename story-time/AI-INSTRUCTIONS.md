# Story Time production guide for ChatGPT and Antigravity

Story Time has its own paper theatre and a ten-question listening activity. The main Library stays a reading experience. Only make a production when Kas picks a finished Library title and assigns the work. Read the Hub's `PAPER-LOOK.md`, `RULES.md` and `AGENTS.md`.

## One shared queue

The live `story-time/WAITING-LIST.md` in this repository is authoritative. Run commands from the Hub root. The tool always reads the latest origin/main for queue operations. Use Python 3.11 or newer, Git and Node. Never call the Library publishing tool to reserve Story Time work.

- When Kas selects a title, run `python3 tools/bake-story.py add "<Library title>"`. This only queues it.
- See current assignments with `python3 tools/bake-story.py list`.
- When assigned a production, run **one** claim command. ChatGPT runs `python3 tools/bake-story.py start --by ChatGPT`. Antigravity uses its own name. For a specific waiting title use `python3 tools/bake-story.py start <slug> --by Antigravity`.
- Wait for the successful claim message. Another maker may have taken the title first. A stale push retries with the winning queue. If anything fails, check the live list before working. Never assume a disconnected copy is current.
- Only the named maker drops a claim, using `python3 tools/bake-story.py drop <slug> --by ChatGPT` with their own name. This puts it back at the front.
- Work on a fresh local branch based on the latest origin/main after claiming. Preserve other makers' edits. The queue tool uses an isolated worktree and never stages your current checkout.

## Make a story

Write in `story-time/stories/<slug>/`. Use the two existing productions as examples. The shelf reads `story-time/catalog.json`. The player loads only the selected story. The Library supplies the existing art, narrator and word times. Do not edit the Hub, Library, shared player, rewards or ladder to make a title.

1. Read the whole book, look at all the art and listen to the narration. Pick moments where movement, an environmental sound, a word on card or a visual clue helps tell this particular story. No quotas. Keep attention on one thing. Avoid repeated unrelated movement and surprise loud effects.
2. Create `direction.json` with book ID, version, speed (normally 0.92), poster, lead, gap, tail and every scene in order. A poster gives page number, CSS position and scale. A camera frame gives original page seconds, left, top and width in painting pixels. Use 16 to 9 framing. Additional cut-outs go in artwork/ as WebP. List their basenames in extras.
3. Create `effects.js` using the registration pattern in Cake. Return cover and paint, plus optional reveal and chart. Keep creative code within the story. Use audio time for all animation. There is no calm mode (`RULES.md` §3). A supplied frame should paint a clean still. Extra cut-outs are in images by basename. Never load external resources or write to storage.
4. Create `score.py` using the audio helpers in `tools/story-audio.py`. The sample rate is 24 kHz. Produce music and aux as separate NumPy arrays matching voice. Use cue(page, zero-based word) for sound effects. Use only original or cleared sounds. Optional audio/ sources must have lower-case, hyphenated MP3 or WAV filenames. The bake produces one continuous, levelled narration master from Library clips and two separate sound tracks.
5. Write `questions.json` with ten questions in order. Give each a stable id, part (beginning, middle or end), type (who, where, when, what, why, feelings, sequence or evidence), q, three answers in a, zero-based right index, hint and reply. Start easy. Use UK English, one idea per question, no tricks or outside knowledge. Aim for 80% right first time. Use at most 15 words per question, hint or reply and seven per answer. Make wrong options plausible and similar in length.
6. Every answer needs evidence. Give the one-based page and clip with inclusive zero-based word indices. An optional window in baked page seconds can fine-tune speech boundaries. Use poster and view for a still that avoids revealing the answer. Use recorded only when the first Library talk recording matches the question and any spoken answer order. Other questions use the Hub's read-aloud support. Replaying or opening a key before the first answer counts as prompted.

## Check and release

- Install FFmpeg, NumPy, SciPy and Pillow. Run `python3 tools/bake-story.py bake <slug>` to build the local media, timed manifest and local shelf entry. Check an existing bake with `python3 tools/bake-story.py check <slug>`. Run `node tools/check-all.mjs`.
- Serve the checkout locally. Watch the whole episode in the real player on Chromebook and phone. Test a miss, every replay, reading aloud, captions, speed, resume, stars and the final card. Check the sound mix and verify no clipping. Only use disposable test records.
- When authorised to publish, use `python3 tools/bake-story.py publish <slug> --by ChatGPT` with your maker name. This adds only the claimed production and its catalogue and contents entries to a fresh copy of main, checks the Hub, and ticks it off in the same normal push. It refuses an existing published title. Never force-push. Corrections to published stories go through a reviewed branch and a version bump.
- Verify the published shelf, quiz and replay in a fresh browser session. Give Kas the link and disclose anything still uncertain.
