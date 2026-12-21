import { loadProgram } from './shaderUtils.js';
import { createMeshBuffers } from './meshBuffers.js';

export class Renderer {
  constructor(canvas) {
    this.gl = canvas.getContext('webgl2');
    if (!this.gl) throw Error('WebGL 2 kullanılamıyor.');
  }

  async initialize() {
    const gl = this.gl;
    this.program = await loadProgram(gl, 'wireframe');
    this.mesh = createMeshBuffers(gl);
    this.uniforms = {};
    for (const name of ['uModel', 'uView', 'uProjection', 'uColor'])
      this.uniforms[name] = gl.getUniformLocation(this.program, name);
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0.035, 0.063, 0.095, 1);
  }

  setMesh(mesh) { this.mesh.update(mesh); }

  render(camera, modelMatrix, color) {
    const {gl, uniforms: u} = this;
    gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(this.program);
    gl.uniformMatrix4fv(u.uModel, false, modelMatrix);
    gl.uniformMatrix4fv(u.uView, false, camera.viewMatrix);
    gl.uniformMatrix4fv(u.uProjection, false, camera.projectionMatrix);
    gl.uniform3fv(u.uColor, color);
    this.mesh.draw(true);
  }

  dispose() {
    this.mesh.dispose();
    this.gl.deleteProgram(this.program);
  }
}
