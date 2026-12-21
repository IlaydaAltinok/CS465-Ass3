import { Renderer } from './rendering/renderer.js';
import { createTestSphere } from './debug/testMesh.js';
import { testCamera } from './debug/testCamera.js';

const canvas = document.querySelector('canvas');
const status = document.querySelector('#status');
const steps = document.querySelector('#steps');
const color = document.querySelector('#color');
const count = document.querySelector('#count');

async function start() {
  const renderer = new Renderer(canvas);
  await renderer.initialize();
  const c = Math.cos(0.4), s = Math.sin(0.4);
  const model = new Float32Array([1,0,0,0, 0,c,s,0, 0,-s,c,0, 0,0,0,1]);

  function draw() {
    const rgb = color.value.slice(1).match(/../g).map(hex => parseInt(hex, 16) / 255);
    renderer.render(testCamera(canvas.width / canvas.height), model, rgb);
  }
  function update() {
    const mesh = createTestSphere(Number(steps.value));
    renderer.setMesh(mesh);
    count.value = steps.value;
    draw();
    status.textContent = mesh.positions.length / 3 + ' vertex · ' +
      mesh.wireframeIndices.length / 2 + ' çizgi';
  }
  steps.addEventListener('input', update);
  color.addEventListener('input', draw);
  update();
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
