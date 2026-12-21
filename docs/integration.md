# Geometry and camera integration

src/main.js uses makeMesh from src/geometry.js and createCamera from src/camera.js.
Call renderer.setMesh(mesh) only when the shape changes. Call
renderer.render(camera, modelMatrix, rgb) after any visible change.

| Mesh field | Type | Layout |
| --- | --- | --- |
| positions | Float32Array | object-space xyz per vertex |
| normals | Float32Array | outward unit xyz per vertex |
| texCoords | Float32Array | uv in [0,1] per vertex |
| indices | Uint32Array | CCW triangle triples |
| wireframeIndices | Uint32Array | grid edge pairs without diagonals |

Duplicate vertices at UV seams. Attribute locations are 0, 1 and 2 respectively.
Use column-major Float32Array(16) for modelMatrix, camera.viewMatrix and
camera.projectionMatrix. camera.position is a world-space Float32Array(3).
RGB components are in [0,1].

The optional fourth render argument is the settings object emitted by
src/ui/renderingControls.js. Omit it for wireframe. Shaded modes use a
world-space point light and require an invertible model transform.
Texture patterns multiply the base color before adding specular highlights.
