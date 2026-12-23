#!/usr/bin/env bash
# Regenerates assets/demo/example.gif and contact-sheet.png from the example storyboard by
# running the pipeline's own scripts on a throwaway Remotion project. Needs Node 20.19+,
# ffmpeg/ffprobe, Python 3.10+, and network for the one-time scaffold.
# Run from anywhere: bash assets/demo/regenerate.sh
set -euo pipefail
REPO="$(cd "$(dirname "$0")/../.." && pwd)"
WORK="$(mktemp -d)/demo"
echo "working in $WORK"
npx -y create-video@4.0.551 --yes --blank "$WORK" >/dev/null
cd "$WORK"
# The scaffold installs the newest Remotion, so every package is named here to get one version.
npm i --silent --save-exact remotion@4.0.551 @remotion/cli@4.0.551 @remotion/eslint-config-flat@4.0.551 \
  @remotion/transitions@4.0.551 @remotion/google-fonts@4.0.551 @remotion/paths@4.0.551
npx remotion versions >/dev/null
cp "$REPO/skills/animation-storyboard/assets/storyboard.example.json" storyboard.json
python3 - <<'PY'
import json, pathlib
s = json.loads(pathlib.Path("storyboard.json").read_text()); s["targets"] = ["linkedin-4x5"]; pathlib.Path("storyboard.json").write_text(json.dumps(s, indent=2))
pathlib.Path("animation.config.json").write_text(json.dumps({"version": 1, "remotion_license_basis": "individual", "storyboard": "storyboard.json", "targets": ["linkedin-4x5"]}))
PY
python3 "$REPO/skills/animation-storyboard/scripts/validate_storyboard.py" storyboard.json
python3 "$REPO/skills/vector-scene-layout/scripts/frame_tokens.py" --target linkedin-4x5 --ts > src/tokens.ts
cp -R "$REPO/skills/vector-scene-layout/assets/templates/"* src/
cp "$REPO/skills/smooth-motion-choreography/assets/templates/motion.ts" "$REPO/skills/smooth-motion-choreography/assets/templates/Video.tsx" src/
# The demo's own scenes: one persistent two-window world drawn with SVG primitives.
cp "$REPO/assets/demo/scenes/"*.tsx "$REPO/assets/demo/scenes/index.ts" src/scenes/
rm -f src/Composition.tsx
python3 "$REPO/skills/smooth-motion-choreography/scripts/lint_motion.py" src
python3 "$REPO/skills/animation-export-presets/scripts/render.py" --project . --preset linkedin-4x5
python3 "$REPO/skills/animation-frame-qa/scripts/qa_frames.py" out/linkedin-4x5.mp4 --out out/qa-linkedin-4x5 --family feed --storyboard storyboard.json
# README GIF straight from the master (the 18 s example is longer than the GIF preset's 15 s policy).
# No dithering and 128 colours: the scenes are flat, so this is smaller and closer to the master.
ffmpeg -v error -y -i out/masters/linkedin-4x5.mp4 -vf "fps=15,scale=640:-2:flags=lanczos,palettegen=stats_mode=diff:max_colors=128" out/palette.png
ffmpeg -v error -y -i out/masters/linkedin-4x5.mp4 -i out/palette.png -lavfi "fps=15,scale=640:-2:flags=lanczos[x];[x][1:v]paletteuse=dither=none:diff_mode=rectangle" -loop 0 "$REPO/assets/demo/example.gif"
cp out/qa-linkedin-4x5/contact.png "$REPO/assets/demo/contact-sheet.png"
echo "regenerated $REPO/assets/demo/"
