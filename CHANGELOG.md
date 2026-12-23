# Changelog

All notable changes to this repository's skills are documented here.
Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/);
versioning: [SemVer](https://semver.org) on the plugin manifest
(breaking skill-interface change → major, new skill → minor, fix → patch).

## [Unreleased]

## [0.2.0] - 2026-12-23

### Added
- README demo rebuilt as a persistent two-window vector world (`assets/demo/scenes/`): cursor drag and pile-up, clock draining a calendar, click-drawn accent connector, packets that straighten the pile, checks, collapse into the mark; regenerates from `assets/demo/regenerate.sh`.
- `storytelling-animation` declares its six steps, says how to load each one, and names the only points where it stops to ask.
- `vector-asset-sourcing`: a video drawn entirely in code can now pass with an empty asset list, and a media file in `public/` that has no manifest entry fails the check.
- `vector-asset-sourcing`: a "Client work" trap for Flaticon and Storyset content, and the id `Remix-Icon-1.0` in the checker.
- A graded quality case for every skill, and a whole-job request among the near-misses of every step.

### Changed
- `vector-scene-layout`: the scaffold now uses Remotion 4.0.551 (was 4.0.522) and Node 20.19+, 22.13+ or 24+ (was 18+), which the current Remotion template asks for.
- `storytelling-animation`: the status script counts every file in `src/` and `public/`, so an edit to `motion.ts`, a shared component or an asset reopens the steps after it. After the motion step it asks for fresh stills.
- `animation-export-presets`: `--reuse-masters` renders again when the scenes, assets or Remotion version changed, not only the storyboard.
- `vector-scene-layout`: `render_stills.py` reads `--out` relative to `--project`, as `render.py` does.
- `animation-storyboard`: LinkedIn now says feed videos under 30 seconds loop with no way to turn it off. The Netflix, BBC and LinkedIn sources point to their current pages.
- License notes: Icons8 gives SVG files only on a paid plan, free Lordicon files may not be changed, unDraw forbids automated downloads, edited LottieFiles animations keep the LottieFiles license, and Remotion's free license needs written permission for schools and government bodies.
- The README demo is rendered with the corrected fade and is 1.5 MB (was 1.9 MB).
- README rewritten.
- skillskit 0.4 tooling: live evals against a real agent and stricter checks.

### Fixed
- `smooth-motion-choreography`, `vector-scene-layout`: in every fade, the old text card stayed at full strength under the new one and then vanished in one frame. Both `Video.tsx` templates now fade it out. **Existing projects:** use `fade({ shouldFadeOutExitingScene: true })` in your `src/Video.tsx`.
- `animation-frame-qa`: no image could be made with FFmpeg 9, which removed an option the script used.
- `animation-frame-qa`: `--record` ignored the first decision it was given, so a recorded failure could be lost and a review could never be completed in one call.
- `animation-frame-qa`: per-beat stills of a GIF or a loop showed the wrong moment, or failed the review. A video that is longer or shorter than its storyboard is now reported.
- `vector-scene-layout`: the documented scaffold command left an empty folder in an agent's shell, and the package command after it mixed two Remotion versions.
- `vector-asset-sourcing`: the documented check command looked for files in the wrong folder. Remix Icon was listed as Apache-2.0; it has had its own license since January 2026.
- `smooth-motion-choreography`: the documented seam strip put the first frames before the last ones and hid the seam. The linter no longer flags code in comments after an apostrophe in JSX text.
- `storytelling-animation`: re-rendering one still no longer hides other stills that are out of date.
- `vector-scene-layout`: `render_stills.py --project <folder>` works from another folder.
- `animation-export-presets`: published files are no longer readable by their owner only.
- A missing `ffmpeg`, `ffprobe` or `npx` gives a clear error instead of a stack trace.

### Security
- `assets/demo/regenerate.sh` works in a new temporary folder and no longer deletes the folder named in `WORK`.

## [0.1.0] - 2026-09-08

### Added
- `storytelling-animation`: end-to-end orchestrator over the six pipeline skills with a gate per step and a disk-based pipeline status script.
- `animation-storyboard`: brief → validated `storyboard.json` (contract v1) with reading-hold timing, transitions, budgets and loop semantics.
- `vector-asset-sourcing`: icon/illustration/Lottie pack selection with a license matrix, an assets manifest checker and attribution output.
- `vector-scene-layout`: Remotion scaffold, per-target design tokens (safe areas, type scale, stroke, contrast), templates and per-beat still renders.
- `smooth-motion-choreography`: motion vocabulary with easing/spring tokens, loop-wrap Video template, animated card, and a flicker/strobe linter.
- `animation-export-presets`: sourced LinkedIn/PowerPoint/GIF/custom presets, master-plus-derivative renderer with a license gate, and an ffprobe/atom-order/decode checker.
- `animation-frame-qa`: bounded contact sheet, phone-width stills, safe-area overlay, loop seam strip, luminance flash report and a look-at-it checklist.
- Repository scaffolded from the skills template.
