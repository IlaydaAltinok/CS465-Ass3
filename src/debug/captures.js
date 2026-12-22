import { Renderer } from '../rendering/renderer.js';
import { testCamera } from './testCamera.js';
import { makeMesh } from '../geometry.js';

// Fixed presets for repeatable exports using the interactive mesh generator.
function exampleMesh(ring) {
  return makeMesh(ring ? {
    surface: 'toroid', x: 1.45, y: .43, z: 1.45, ring: 1.02 / .43,
    latitude: .82, longitude: .75, steps: 128
  } : {
    surface: 'ellipsoid', x: .96, y: .96, z: .96,
    latitude: .9, longitude: .88, steps: 128
  });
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
