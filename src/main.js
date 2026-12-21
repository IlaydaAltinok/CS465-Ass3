import { setupControls } from './ui/renderingControls.js';
import { Renderer } from './rendering/renderer.js';
import { createTestSphere } from './debug/testMesh.js';
import { testCamera } from './debug/testCamera.js';

const canvas = document.querySelector('canvas');
const status = document.querySelector('#status');

async function start() {
  const renderer = new Renderer(canvas);
  await renderer.initialize();
  const c = Math.cos(0.4), s = Math.sin(0.4);
  const model = new Float32Array([1,0,0,0, 0,c,s,0, 0,-s,c,0, 0,0,0,1]);
  let options, mesh;

  function draw() {
    renderer.render(testCamera(canvas.width / canvas.height), model, options.color, options);
  }
  setupControls(next => {
    if (next.steps !== options?.steps) {
      mesh = createTestSphere(next.steps);
      renderer.setMesh(mesh);
    }
    options = next;
    draw();
    const primitives = next.mode === 'wireframe'
      ? mesh.wireframeIndices.length / 2 + ' çizgi'
      : mesh.indices.length / 3 + ' üçgen';
    status.textContent = 'Test küresi · ' + mesh.positions.length / 3 + ' vertex · ' + primitives;
  }, file => renderer.setCustomTexture(file));
  document.querySelector('#save').addEventListener('click', () => {
    draw();
    const link = document.createElement('a');
    link.download = 'surface-' + options.mode + '.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  });
  new ResizeObserver(() => {
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * devicePixelRatio));
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * devicePixelRatio));
    draw();
  }).observe(canvas);
}

start().catch(error => {
  status.textContent = error.message;
  console.error(error);
});
