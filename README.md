<p align="center">
  <img src="assets/icon.svg" alt="storytelling-animation icon" width="128"/>
</p>

# Storytelling Animation Skills

**Give your coding agent a brief and get a finished vector animation for LinkedIn or PowerPoint: readable on a phone, smooth, and reviewed before you see it.**

[Quick start](#quick-start) · [Skills](#skills) · [How it works](#how-it-works) · [Limits](#limits) · [Setup prompt](docs/setup-prompt.md)

[![CI](https://github.com/Paldom/storytelling-animation/actions/workflows/ci.yml/badge.svg)](https://github.com/Paldom/storytelling-animation/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![skills.sh](https://skills.sh/b/Paldom/storytelling-animation)](https://skills.sh/Paldom/storytelling-animation)

📝 **your brief** → 🎬 **storyboard** → 🎨 **assets and scenes** → 🌀 **motion** → 📦 **MP4 or GIF** → 🔍 **frame review**

Seven [Agent Skills](https://agentskills.io) for people who need a short animated explainer and have a coding agent but no motion designer. Asked directly, an agent tends to write animation code at once, guess the timing and call it done without looking at a frame. Here every step ends in a check that has to pass.

## Demo

<p align="center">
  <img src="assets/demo/example.gif" alt="The example storyboard as a finished animation: a cursor piles rows between two app windows, a clock drains a calendar, one click draws the connector, packets straighten the pile, checks land, and the world collapses into the mark" width="420"/>
</p>

The [example storyboard](skills/animation-storyboard/assets/storyboard.example.json) after layout, motion and export. The [scenes](assets/demo/scenes/) are drawn in code, the review step made the [contact sheet](assets/demo/contact-sheet.png), and [one script](assets/demo/regenerate.sh) rebuilds both.

## What you get

- 📖 **Text people can finish reading.** Feeds autoplay muted, so each card stays still for its word count, based on BBC and Netflix subtitle guidance.
- 📱 **Layouts that survive a phone.** Text sizes, margins and line widths are computed for each target, and every scene is viewed at 390 px wide.
- 🌀 **Motion without flicker or jumps.** Every value follows the frame number, a linter finds what would flicker, and loops cross-fade into their own start.
- ⚖️ **Assets you are allowed to use.** A license for every file, a table of packs with their terms, and the credit lines written out.
- 📦 **Files made for where they go.** LinkedIn 4:5, 1:1, 9:16 and 16:9, PowerPoint in 1080p and 4K, GIF, or any size, each file checked against its preset.
- 🔍 **A review before "done".** The agent has to look at phone-size stills and record a verdict on each point.

## Quick start

You need an agent that reads Agent Skills (Claude Code, Codex, Cursor and others), Node.js 20.19+, 22.13+ or 24+, ffmpeg with ffprobe, and Python 3.10 or newer.

```bash
npx skills add Paldom/storytelling-animation
```

Then describe the video, or call a skill by name:

```text
/storytelling-animation Teams waste hours copying data between tools. Our connector syncs it in one click. Try it free at example.com. For LinkedIn 4:5 and a PowerPoint slide. Dark navy, off-white text, blue accent, Inter.
make an 8 second looping intro for my title slide: "Quarterly review, Q3 2026"
/animation-frame-qa out/linkedin-4x5.mp4
```

The first one shows you the beats, builds the video in a new `animation/` folder and stops only for choices that are yours, such as which Remotion license applies to you. It is finished when its status check prints this:

```text
PASS  storyboard  validator exit 0
PASS  assets      manifest checks clean
PASS  layout      files and stills present and current
PASS  motion      lint clean
PASS  export      every target rendered, current and checked
PASS  qa          every deliverable reviewed and recorded
ALL GATES PASSED
```

| Other ways to install | Command |
| --- | --- |
| Specific agents | `npx skills add Paldom/storytelling-animation -a claude-code -a codex` |
| GitHub CLI 2.90 or newer | `gh skill install Paldom/storytelling-animation` |
| One skill, pinned to a release | `gh skill install Paldom/storytelling-animation animation-storyboard --pin v0.1.0` |
| Claude Code plugin | `/plugin marketplace add Paldom/storytelling-animation`, then `/plugin install storytelling-animation@storytelling-animation` |

## Skills

Start with the first one. It runs the other six in order, and each of those also works alone.

| Skill | Use it when | What you get | Try |
| --- | --- | --- | --- |
| [`storytelling-animation`](skills/storytelling-animation/) | You have a brief and want the finished video | Checked MP4 or GIF files for every target, with a delivery summary | `/storytelling-animation <your brief>` |
| [`animation-storyboard`](skills/animation-storyboard/) | You have a message and need the story, or the text goes by too fast | `storyboard.json`: beats, on-screen text and timing that leaves time to read | `/animation-storyboard 30 seconds for LinkedIn about our new API` |
| [`vector-asset-sourcing`](skills/vector-asset-sourcing/) | You need icons or illustrations, or wonder if you may use one | One matching pack, clean files, a license per file and the credits | `/vector-asset-sourcing can we use this Storyset picture for a client?` |
| [`vector-scene-layout`](skills/vector-scene-layout/) | The storyboard is ready, or text is too small or cut off | A Remotion project with one still scene per beat and sizes for each target | `/vector-scene-layout` |
| [`smooth-motion-choreography`](skills/smooth-motion-choreography/) | Scenes need animating, or motion jerks, flickers or jumps at the loop | Entrances, holds, transitions and loops from a small, fixed set of moves | `/smooth-motion-choreography the loop jumps at the seam` |
| [`animation-export-presets`](skills/animation-export-presets/) | The animation is done, or a player refuses the file | MP4 or GIF per platform, each checked before it replaces the old one | `/animation-export-presets LinkedIn and PowerPoint` |
| [`animation-frame-qa`](skills/animation-frame-qa/) | A render exists and you want to know if it is good enough to post | Contact sheet, phone-size stills, loop strip and a verdict per point | `/animation-frame-qa out/linkedin-4x5.mp4` |

## How it works

Each step leaves files that the next one reads, so a session can stop and resume. A problem goes back to the step that owns it, and everything after that step is checked again.

1. **[Required]** Storyboard: the brief becomes `storyboard.json`. Refused: a card that is gone before it can be read, a video over its length limit.
2. **[Required]** Assets: icons and illustrations from one pack, or shapes drawn in code. Refused: a file without a license, a missing credit, scripts or pictures hidden in an SVG.
3. **[Required]** Layout: one still scene per beat and target. The agent opens each still at phone size.
4. **[Required]** Motion: entrances, holds, transitions and the loop. Refused: anything that depends on the clock instead of the frame. The agent looks at a strip of frames around every transition.
5. **[Required]** Export: one master per layout, one file per target. Refused: wrong size, frame rate, colour tags or file size, and a file that does not decode to the end.
6. **[Required]** Review: images made for looking, and a recorded verdict for each point.
7. **[Optional]** Run all of it unattended with the paste-ready [setup prompt](docs/setup-prompt.md).

The numbers behind the checks come from LinkedIn and Microsoft help pages, FFmpeg and Remotion documentation, BBC and Netflix subtitle guidance, and the Material and Carbon motion tokens. Each skill's `references/` folder names the source and the day it was checked, and marks what is this repo's own policy.

## Limits

- **The video engine has its own license.** [Remotion](https://www.remotion.dev/docs/license/faq) is free for individuals, companies of up to three people and non-profits. Everyone else needs a paid Company License. The export step stops until you say which one applies.
- **Silent by design.** No voice-over, music or caption files: the text on screen tells the story.
- **Vector only.** No photos, footage or generated video. For a recorded tour of a web app, use [screenshooter](https://github.com/Paldom/screenshooter).
- **Posting stays with you.** Nothing is uploaded, and nobody can tell from the file alone what LinkedIn will do to it. Try a test upload, and play the slide once on the machine that will present it.
- **Not a flash-safety test and not legal advice.** The review lists sudden brightness changes, and the license table quotes each vendor's terms with a date.
- **Not measured yet.** There are no numbers on how much better an agent does with these skills than without them. The scripts were last run on macOS with Remotion 4.0.551 and FFmpeg 8.0.1 and 9.1.

## Repository structure

```
skills/           # the seven skills: SKILL.md, evals/, scripts/, references/, assets/
docs/             # setup prompt, authoring guide, eval method, README standard
assets/           # icon, demo and the demo's source
scripts/          # the gate: validator, eval scorer, live-eval harness
skills.sh.json    # groupings for the skills.sh page
.claude/          # hooks and the bundled add-skill / publish-repo skills
.claude-plugin/   # plugin and marketplace manifests
```

Agent instructions are in [AGENTS.md](AGENTS.md). `make check` runs the full gate, `make hooks` installs the commit-time layer, and CI runs the gate on every PR.

## Contributing and support

Contributions are welcome: [CONTRIBUTING.md](CONTRIBUTING.md) has the skill-proposal process and the PR checklist, and the [Code of Conduct](CODE_OF_CONDUCT.md) applies. Questions go to [SUPPORT.md](SUPPORT.md), bugs and proposals to the [issue templates](../../issues/new/choose), security problems privately as [SECURITY.md](SECURITY.md) describes.

## License

[MIT](LICENSE) © 2026 Paldom

<!-- attribution:start -->
---

[![Built with skillskit](https://img.shields.io/badge/built%20with-skillskit-F5A623)](https://github.com/Paldom/skillskit)

Scaffolded with [skillskit](https://github.com/Paldom/skillskit) — eval-first Agent
Skills tooling. This line is yours to delete; nothing checks for it.
<!-- attribution:end -->
