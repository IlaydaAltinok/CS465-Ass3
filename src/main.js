import { setupControls } from './ui/renderingControls.js';
import { Renderer } from './rendering/renderer.js';
import { makeMesh } from './geometry.js';
import { createCamera } from './camera.js';

const canvas = document.querySelector('canvas');
const status = document.querySelector('#status');

async function start() {
  const renderer = new Renderer(canvas);
  await renderer.initialize();
  const model = new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]);
  const camera = createCamera(canvas, draw);
  document.querySelector('#home').addEventListener('click', () => {
    camera.reset();
    draw();
  });
  document.querySelector('#controls').addEventListener('reset', camera.reset);
  let options, mesh;
  let pending;
  const save = document.querySelector('#save');
  const notice = document.querySelector('#notice');

  function draw() {
    renderer.render(camera.matrices(), model, options.color, options);
  }
  setupControls(next => {
    if (!options || Object.keys(next.geometry).some(key => next.geometry[key] !== options.geometry[key])) {
      mesh = makeMesh(next.geometry);
      renderer.setMesh(mesh);
    }
    options = next;
    draw();
    const request = next.mode !== 'wireframe' && next.reflection > 0
      ? renderer.prepareEnvironment(next.environment) : undefined;
    if (request !== pending) {
      pending = request;
      save.disabled = Boolean(request);
      notice.textContent = request ? 'Loading panorama…' : '';
      request?.then(() => {
        if (pending !== request) return;
        draw();
        notice.textContent = '';
      }).catch(() => {
        if (pending === request) notice.textContent = 'Could not load the panorama. Reflections are off.';
      }).finally(() => {
        if (pending === request) {
          pending = undefined;
          save.disabled = false;
        }
      });
    }
    const primitives = next.mode === 'wireframe'
      ? mesh.wireframeIndices.length / 2 + ' lines'
      : mesh.indices.length / 3 + ' triangles';
    status.textContent = mesh.positions.length / 3 + ' vertices · ' + primitives;
  }, file => renderer.setCustomTexture(file));
  save.addEventListener('click', () => {
    draw();
    const link = document.createElement('a');
    link.download = options.geometry.surface + '-' + options.mode + '.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  });
  new ResizeObserver(() => {
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * devicePixelRatio));
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * devicePixelRatio));
    draw();
  }).observe(canvas);
}

await start().catch(error => {
  status.textContent = error.message;
  console.error(error);
});
