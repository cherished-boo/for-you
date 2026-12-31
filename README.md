# For Saanvi
1. Copy `lily_bouquet.py` here, and your rose file renamed to `original_rose.html`.
2. `pip install numpy pygame` then `python build.py` (creates lily.bin, lily.json, rose.html).
3. `python -m http.server 8000` and open http://localhost:8000 (double-clicking index.html won't work).
4. Deploy: drag this whole folder onto app.netlify.com/drop, or run `npx vercel` inside it. Share the link.

## Edit these
data/letter.js, data/months.js, data/resolutions.js, assets/photos, assets/music.
The Haryanvi line goes in `const HARYANVI = ""` in rose.html (rebuilding overwrites it, so edit build.py too if you rebuild).

## Differences and limits
- Lily: same exported geometry and lighting; browser draws the nearest letter per cell. Not ported: camera close-up, depth outlines, debug HUD. Butterfly dust intro is simplified.
- Rose: 11 other Indian-language entries removed (including Urdu and Nepali), Sindhi added.
- iPhone ignores the volume slider (use the side buttons). Browsers may require tapping Play again.
- A deployed link is public to anyone who has it.
