# The 3D scenes

Each page's scene is built here in Blender, then moved on the site by `resources/js/scene/acts.js`.

1. `python3 -m pip install bpy pillow numpy shapely` (Blender as a Python package, made with 5.3).
2. Put the Packrs game's model files (`.glb`) in a folder and name it: `export PACKRS_MODELS=/path/to/models`. They aren't in this repository, because they are 41 MB.
3. Build one scene: `python3 services.py cod`. The names are in the `ALL` list at the end of each file. Add `--fast` for a rough look.

It writes `public/scenes/<scene>.glb` (shapes with the light already painted in) and `<scene>.webp` (the picture people see first, and the only one on phones that can't draw 3D).

- `kit.py`: the workshop. Loads models, bakes light into the points, writes the files.
- `services.py`: the services page and the five services. `places.py`: maps, roads, cities, prices, booking. `pages.py`: tracking, about, contact, shops, Nepali, privacy, not found. `home.py`: the front page.
- `art/`: outlines of countries and Nepal (Natural Earth, public domain), the font for signs (Anek, OFL), and drawings of our own.

Two rules keep phones happy: under 50,000 triangles and under 1.5 MB a scene. A scene's groups (`van`, `p0`, `flapN` …) are the names `acts.js` moves, so change them in both places.
