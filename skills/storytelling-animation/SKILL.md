---
name: storytelling-animation
description: Produces a finished vector storytelling animation video from a brief, end to end - storyboard, licensed assets, phone-legible layout, smooth Remotion motion, LinkedIn, PowerPoint or custom-size exports, frame QA, one gate per step. Use when the user asks to make, create or produce an animated explainer, story video or LinkedIn animation from a brief. Not for one step, narration or screencasts.
license: MIT
---

# storytelling-animation

**After every step, run the status script again and do what its `NEXT:` line says. Stop
only at `ALL GATES PASSED` or at a stop listed below.** A step's skill does not hand
control back: carrying on is your job.
```bash
python3 "${CLAUDE_SKILL_DIR}/scripts/pipeline_status.py" --project .
```
It reads the files on disk, re-runs the sibling validators and checks freshness, so it is
also how a session is resumed. It exits 1 while a gate is open. It cannot see whether you
looked at an image: that part of a gate is yours.

Drives the whole pipeline from a written brief to delivered files. It fixes the failure
where an agent jumps straight to Remotion code, guesses timing, sizes and encoding, and
declares a video done without ever looking at a frame.

## When to use / when NOT to use

Use when someone wants the animation made: "make an animated explainer from this",
"produce the LinkedIn video for this launch", "build the looping intro for the deck",
including re-runs after a brief change.

Do NOT use when the request is one step (only the storyboard, only an export, only
a review): load that step's skill and stop driving. Not for screen-recorded walkthroughs,
narrated or AI-generated talking-head video, decks, or editing footage.

## How to run a step

Load the skill by name with your harness's skill loader (Claude Code: the Skill tool) and
say in words what it gets: which file, which targets. If the loader refuses it or the
skill is not installed, stop and tell the user which skill it is; never read its file to
get around a refusal, and never improvise the step. Only a harness with no loader at all
reads the step's `SKILL.md` from its catalog and runs the scripts from that step's folder.

## Workflow

Read `references/pipeline.md` once (gates, files, change propagation). Then:

1. **Storyboard** with `animation-storyboard`, from the brief. Leaves `storyboard.json`.
   Gate: its validator exits 0. Show the user the governing idea and the beats (text,
   seconds), and go on: changes are cheap until step 4.
2. **Assets** with `vector-asset-sourcing`, from the storyboard's `visual` fields. Leaves
   `public/`, `assets/manifest.json`, `ATTRIBUTION.md`. Gate: its checker exits 0. Tell
   the user the pack and any credit line.
3. **Layout** with `vector-scene-layout`, for every target. Leaves the Remotion project in
   `animation/` (the project root from here on, so `--project animation`), with the
   license basis in `animation.config.json`, tokens, one static scene per beat and
   `out/stills/`. Gate: a still per beat and target, each opened at phone width.
4. **Motion** with `smooth-motion-choreography`. Leaves animated scenes, transitions and
   the loop wrap. Gate: its linter exits 0 and the transition and seam strips look right.
   Then render the stills again: the scene files changed, so the status script asks for it.
5. **Export** with `animation-export-presets`. Leaves `out/<preset>.mp4|gif` per target.
   Gate: every preset reported as published, which means its checker passed.
6. **QA** with `animation-frame-qa`, per deliverable. Leaves `out/qa-<target>/`. Gate:
   every check recorded `pass` after you looked. A defect goes back to the step that owns
   it (table in the pipeline reference), and every later gate runs again.

## Stop and ask

Only here; do everything else without asking.

- The brief does not say what the viewer should believe or do, and it cannot be inferred.
- You do not know which Remotion license basis applies (before step 5 at the latest).
- An asset needs a purchase, a visible credit, or a download only a person may do.
- The same gate fails twice for the same reason.
- Before anything leaves the machine: uploading and posting are the user's.

## Output spec

- `out/<preset>.mp4|gif` for every target, each with a passing `check_output.py`
  and a `qa-<preset>/report.json` with every check recorded `pass`.
- A delivery summary: file per destination, handling notes (PowerPoint: Start
  Automatically, Loop until Stopped, no Compress Media; LinkedIn: MP4 upload, credit
  line in the post if `ATTRIBUTION.md` has one), the license basis, and the manual
  steps left (test upload, presenter machine).
- The storyboard's governing idea and anything from the brief that was dropped or
  changed, stated plainly.

## Gotchas

- The gates are the point. Skipping a still or a strip to save time is how unreadable
  phone text and broken seams ship.
- Fix upstream, re-run downstream. A timing change is a storyboard edit; a legibility
  problem is a layout edit; a seam is a motion edit; never a re-encode.
- One storyboard file: `timeline.ts` imports `storyboard.json` from the project root;
  do not keep a second copy elsewhere.
- Silent by design: on-screen text is the narration; there is no audio track unless
  the brief adds one, and the storyboard contract has no captions field.
- Targets multiply work: each aspect ratio gets its own stills, strips and QA.
- Say "not done" when it is not done: list the open gate and what it needs.

## Pointers

- `references/pipeline.md` — gates, project layout, change propagation, preconditions.
- `scripts/pipeline_status.py` — gate state from disk; `--self-test`.
