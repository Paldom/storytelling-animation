# Remotion project structure for a storyboard-driven animation

## Scaffold (once per animation)

```bash
npx -y create-video@4.0.551 --yes --blank --skills animation   # a new folder; it refuses one with files in it
cd animation
npm i --save-exact remotion@4.0.551 @remotion/cli@4.0.551 @remotion/eslint-config-flat@4.0.551 \
  @remotion/transitions@4.0.551 @remotion/google-fonts@4.0.551 @remotion/paths@4.0.551
npx remotion versions                               # must exit 0: one version everywhere
mv ../storyboard.json ../assets ../ATTRIBUTION.md . && mv ../public/* public/
```

- `--yes` is required: without it, in a shell with no terminal, the command stops at a
  prompt, exits 0 and leaves an empty folder. `--skills` adds the official Remotion API
  skills to this project only.
- The scaffold ignores its own version number: it fetches the current template and
  installs the newest Remotion. Hence the second command, which names every Remotion
  package. If `npx remotion versions` still lists a mismatch, install that package at
  the same version too.
- The template asks for Node 20.19+, 22.13+ or 24+.
- Outside a Git repository the scaffold runs `git init` and makes one commit.
- The last line moves what the earlier steps wrote (leave out what does not exist), so
  that there is one copy of each.
  From here on the new folder is the project root.

Write `animation.config.json` in the project root before anything renders:

```json
{
  "version": 1,
  "remotion_license_basis": "individual | company-of-3-or-fewer | non-profit | company-license:<id>",
  "storyboard": "storyboard.json",
  "targets": ["linkedin-4x5", "pptx-16x9"]
}
```

`remotion_license_basis` records why this project may use Remotion. Remotion is free
for individuals, for-profit organisations of up to 3 people (contractors count), and
non-profits; every other organisation needs a Company License. Two cases to know:

- Government bodies and educational institutions need Remotion's written permission to
  use the free licence as a non-profit.
- A client who only receives the finished video is not counted. A client who gets or
  works on the project code is: then both headcounts add up.

Sources, checked 2026-12-23: github.com/remotion-dev/remotion/blob/main/LICENSE.md,
remotion.dev/docs/license/faq, remotion.dev/docs/terms (TeamSize); prices at
remotion.dev/docs/license/pricing. Remotion 5 will bring new terms: read them before
upgrading. The export step refuses to render without this field.

## Files

```
animation/
├── animation.config.json     # license basis, storyboard path, targets
├── storyboard.json           # the validated contract (moved in from the storyboard step)
├── assets/manifest.json      # from vector-asset-sourcing
├── public/                   # icons/, illustrations/, lottie/ (copied, never fetched)
└── src/
    ├── index.ts              # registerRoot (from the template)
    ├── Root.tsx              # one <Composition id={target}> per target
    ├── tokens.ts             # generated: frame_tokens.py --ts
    ├── timeline.ts           # beats -> frame schedule, from storyboard.json
    ├── fonts.ts              # loadFont() + waitUntilDone()
    ├── Video.tsx             # TransitionSeries over the beats
    ├── SceneOnly.tsx         # one beat alone, for isolated layout stills
    └── scenes/<beatId>.tsx   # one static scene per beat
```

Templates for `Root.tsx`, `timeline.ts`, `fonts.ts`, `Video.tsx`, `SceneOnly.tsx`
and an example scene are in `assets/templates/`; copy them, then edit the scenes only.

## How the pieces connect

- `tokens.ts` — generated per target; scenes read sizes from `tokensFor(target)`,
  never from literals. Regenerate when a target is added.
- `timeline.ts` — imports `storyboard.json` and applies the same rounding as the
  validator (`Math.floor(s * fps + 0.5)`); exports `beats[]` with
  `durationInFrames`, `overlapOutFrames`, `startFrame`, and `totalFrames`.
  The composition's `durationInFrames` comes from here, never typed by hand.
- `Video.tsx` — a `<TransitionSeries>`: one `<TransitionSeries.Sequence>` per beat,
  a `<TransitionSeries.Transition>` between beats whose `overlapOutFrames > 0`
  (`linearTiming({durationInFrames: overlap})`, presentation from the storyboard's
  `transition.type`). At the layout stage every scene is static; motion comes later.
- `Root.tsx` — for each target in `animation.config.json`, a `<Composition>` with
  `id={target}`, `width/height` from the tokens, `fps` and `durationInFrames` from
  `timeline.ts`, `defaultProps={{target}}`; plus one `<target>--<beatId>` composition
  per beat rendering `SceneOnly`, so a still never contains a neighbour or transition.
- Loops (`storyboard.loop: true`): the period is `totalFrames`; the wrap overlap is
  handled by the motion step (the last beat's tail cross-fades into the hook), the
  layout step only keeps the first and last poses identical.

## Verify on stills

```bash
python3 "${CLAUDE_SKILL_DIR}/scripts/render_stills.py" storyboard.json --target linkedin-4x5 --out out/stills
python3 "${CLAUDE_SKILL_DIR}/scripts/render_stills.py" storyboard.json --target linkedin-4x5 --phone --out out/stills-phone
```

Look at every still (the agent can read PNG files). Check: text inside the safe
rectangle, sizes at or above tokens, one focal element, contrast, nothing clipped.
Fix the scene, re-render, look again. Only then hand off to motion.
