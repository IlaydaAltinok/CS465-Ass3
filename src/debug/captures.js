import { Renderer } from '../rendering/renderer.js';
import { testCamera } from './testCamera.js';

// Fixed examples for export, independent of the interactive geometry module.
function power(x, exponent) {
  return Math.abs(x) < 1e-12 ? 0 : Math.sign(x) * Math.abs(x) ** exponent;
}

function exampleMesh(ring) {
  const positions = [], normals = [], texCoords = [], indices = [];
  const columns = 256, rows = 160;
  const e = ring ? 0.82 : 0.9;
  const f = ring ? 0.75 : 0.88;
  for (let j = 0; j <= rows; j++) {
    const v = j / rows;
    const b = (v - 0.5) * Math.PI * (ring ? 2 : 1);
    const cb = Math.cos(b), sb = Math.sin(b);
    const radius = ring ? 1.02 + 0.43 * power(cb, e) : 0.96 * power(cb, e);
    for (let i = 0; i <= columns; i++) {
      const u = i / columns, a = u * 2 * Math.PI;
      const ca = Math.cos(a), sa = Math.sin(a);
      positions.push(radius * power(ca, f), (ring ? 0.43 : 0.96) * power(sb, e),
        -radius * power(sa, f));
      // Dual exponents give the outward normal for these equal-axis examples.
      const x = power(cb, 2-e) * power(ca, 2-f);
      const y = power(sb, 2-e);
      const z = -power(cb, 2-e) * power(sa, 2-f);
      const length = Math.hypot(x, y, z);
      normals.push(x / length, y / length, z / length);
      texCoords.push(u, v);
      if (j === rows || i === columns) continue;
      const p = j * (columns + 1) + i, q = p + columns + 1;
      if (ring || j > 0) indices.push(p, p+1, q);
      if (ring || j < rows-1) indices.push(q, p+1, q+1);
    }
  }
  return {
    positions: new Float32Array(positions), normals: new Float32Array(normals),
    texCoords: new Float32Array(texCoords), indices: new Uint32Array(indices),
    wireframeIndices: new Uint32Array()
  };
}

function model(pitch, yaw, scale) {
  const c = Math.cos(pitch), s = Math.sin(pitch);
  const a = Math.cos(yaw), b = Math.sin(yaw);
  return new Float32Array([
    a, s*b, -c*b, 0, 0, c, s, 0, b, -s*a, c*a, 0, 0, 0, 0, 1
  ]).map((value, i) => i === 15 ? 1 : value * scale);
}

const main = document.querySelector('main');
try {
  const canvas = document.createElement('canvas');
  canvas.width = 1600;
  canvas.height = 1200;
  const renderer = new Renderer(canvas);
  await renderer.initialize();
  main.replaceChildren();
  for (const ring of [false, true]) {
    const name = ring ? 'supertoroid-wood' : 'superellipsoid-earth';
    renderer.setMesh(exampleMesh(ring));
    renderer.render(testCamera(4/3), ring ? model(0.77, -0.36, 0.78) : model(0.36, 1.12, 1.02),
      [1, 1, 1], {
        mode: 'phong', mapped: true, light: [-3, 4, 5],
        ambient: ring ? 0.65 : 0.38, diffuse: ring ? 1 : 0.82, specular: 0.19, shine: 48,
        texture: ring ? 'wood' : 'earth', repeat: ring ? [3, 1] : [1, 1]
      });
    if (renderer.gl.getError()) throw Error('WebGL rendering failed.');
    const link = document.createElement('a');
    const image = new Image();
    image.alt = name;
    image.src = canvas.toDataURL();
    link.href = image.src;
    link.download = name + '.png';
    link.append(image, link.download + ' ↓');
    main.append(link);
  }
  renderer.dispose();
} catch (error) {
  main.textContent = error.message;
}
