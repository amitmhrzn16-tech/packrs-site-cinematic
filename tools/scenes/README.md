# The 3D scenes

Each page's scene is built here in Blender, then moved on the site by `resources/js/scene/acts.js`.

1. `python3 -m pip install bpy pillow numpy shapely` (Blender as a Python package, made with 5.3).
2. Put the Packrs game's model files (`.glb`) in a folder and name it: `export PACKRS_MODELS=/path/to/models`. They aren't in this repository, because they are 41 MB.
3. Build one scene: `python3 services.py cod`. The names are in the `ALL` list at the end of each file. Add `--fast` for a rough look.

It writes `public/scenes/<scene>.bin` (shapes with the light already painted in, packed by `pack.py`) and a first `<scene>.webp`.

The pictures people see first (`public/scenes/*.webp`, `public/ride/*.webp`) must be the scene's own first moment as the site draws it, or the page jumps when the 3D takes over. So the ones here were drawn by `acts.js` itself on a clear background, 1100 × 880 at a page's top and 780 × 1760 (tall) or 2000 × 900 (wide) for the front page. Draw them again after a change to a scene, its camera or the start of its act.

- `kit.py`: the workshop. Loads models, bakes light into the points, writes the files.
- `pack.py`: makes a `.glb` less than half the size. `resources/js/scene/model.js` reads it.
- `services.py`: the services page and the five services. `places.py`: maps, roads, cities, prices, booking. `pages.py`: tracking, about, contact, shops, Nepali, privacy, not found. `home.py`: the front page. `vacancies.py`: the vacancies page, put together without Blender from parts of the other scenes.
- `art/`: outlines of countries and Nepal (Natural Earth, public domain), the font for signs (Anek, OFL), and drawings of our own.

Two rules keep phones happy: under 50,000 triangles and under 1.5 MB a scene. A scene's groups (`van`, `p0`, `flapN` …) are the names `acts.js` moves, so change them in both places.
