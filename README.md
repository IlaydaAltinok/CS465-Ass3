İlayda Altınok 22201687
Emir Said Bakan 22302852

# CS465-Ass3

Double-click `index.html` in a WebGL 2 browser. This file works by itself, offline.

For development, edit `studio.html`, `style.css`, and the files under `src/`.
Run `node server.mjs` and open http://127.0.0.1:8000/ to preview source changes.
Run `node build.mjs` to refresh the self-contained `index.html` before sharing it.
Neither command requires installed packages.

Select an ellipsoid or toroid and adjust its half dimensions and exponents.
Drag to orbit, Shift-drag or right-drag to pan, and scroll to zoom.
Reset view preserves the surface and material settings.
Switch between Wireframe,
Gouraud and Phong. Try a grid density of 16 and shininess of 64 to compare
highlights. Both shaded modes support checker and wave textures with independent
U/V repeats. PNG export captures the canvas without the controls.

Lighting uses the same world-space Phong reflection model in both modes.
The shader loader expands local GLSL includes before compilation.
Gouraud evaluates lighting per vertex, Phong per fragment.
Both sample the texture per fragment and leave specular highlights untinted.

See [integration notes](docs/integration.md) for mesh and camera formats.

Click **View both texture examples** to regenerate the two
1600 × 1200 PNGs in [screenshots](screenshots). Click either preview to save it.
These fixed superellipsoid and supertoroid examples use the application's
mesh generator, Phong shaders and UV textures with fixed camera and material settings.

Enable Texture mapping in Gouraud or Phong mode to select a texture. Local PNG, JPEG
and WebP files stay in the browser. Selecting a photo resets the tint to
white and both repeat counts to one.

## Texture credits

Environment mapping uses the world-space reflection direction to sample a
latitude-longitude panorama. Gouraud interpolates vertex reflection vectors.
Phong computes the reflection per fragment. Choose a material, then adjust
reflection strength, rotation and metallic tint independently of UV mapping.
The selected panorama loads on demand and is cached at 2048 × 1024.

- [Studio Small 08](https://polyhaven.com/a/studio_small_08) and
  [Venice Sunset](https://polyhaven.com/a/venice_sunset) from Poly Haven,
  CC0 tone-mapped panoramas.

- [Earth Day Map, Solar System Scope](https://www.solarsystemscope.com/textures/)
  under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
  The original map is included unchanged and projected onto a shaded
  superellipsoid in the Earth capture.
- [Marble 01](https://polyhaven.com/a/marble_01) and
  [Wood Table 001](https://polyhaven.com/a/wood_table_001) from
  [Poly Haven](https://polyhaven.com/license), CC0 diffuse maps.
