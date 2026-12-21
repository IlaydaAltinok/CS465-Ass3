# CS465-Ass3

Run `python -m http.server 8000 --bind 127.0.0.1` from this directory.
Open http://127.0.0.1:8000/ in a WebGL 2 browser.

The demo uses a temporary sphere and fixed camera. Switch between Wireframe,
Gouraud and Phong. Try a grid density of 16 and shininess of 64 to compare
highlights. Both shaded modes support checker and wave textures with independent
U/V repeats. PNG export captures the canvas without the controls.

Lighting uses the same world-space Phong reflection model in both modes.
The shader loader expands local GLSL includes before compilation.
Gouraud evaluates lighting per vertex, Phong per fragment.
Both sample the texture per fragment and leave specular highlights untinted.

See [integration notes](docs/integration.md) for mesh and camera formats.

Open [captures.html](captures.html) on the same server to regenerate the two
1600 × 1200 PNGs in [screenshots](screenshots). Click either preview to save it.
These fixed superellipsoid and supertoroid examples use the application's
Phong shaders and UV textures, independently of the interactive test sphere.
