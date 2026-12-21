import { loadProgram } from './shaderUtils.js';
import { createMeshBuffers } from './meshBuffers.js';
import { createTextures, loadImageTexture, loadMaterials } from './textureManager.js';

export class Renderer {
  constructor(canvas) {
    this.gl = canvas.getContext('webgl2');
    if (!this.gl) throw Error('WebGL 2 kullanılamıyor.');
  }

  async initialize() {
    const gl = this.gl;
    this.programs = {};
    for (const mode of ['wireframe', 'gouraud', 'phong']) {
      const program = await loadProgram(gl, mode);
      const uniforms = {};
      for (let i = 0; i < gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS); i++) {
        const {name} = gl.getActiveUniform(program, i);
        uniforms[name] = gl.getUniformLocation(program, name);
      }
      this.programs[mode] = {program, uniforms};
    }
    this.mesh = createMeshBuffers(gl);
    this.textures = createTextures(gl);
    await loadMaterials(gl, this.textures);
    this.pending = new Map();
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0.035, 0.063, 0.095, 1);
  }

  setMesh(mesh) { this.mesh.update(mesh); }

  prepareEnvironment(name) {
    if (this.textures[name]) return;
    if (!this.pending.has(name)) {
      const url = new URL('../../assets/textures/' + name + '.jpg', import.meta.url);
      const request = loadImageTexture(this.gl, url, true).then(texture => {
        this.textures[name] = texture;
      }).finally(() => this.pending.delete(name));
      this.pending.set(name, request);
    }
    return this.pending.get(name);
  }

  async setCustomTexture(file) {
    const url = URL.createObjectURL(file);
    try {
      const texture = await loadImageTexture(this.gl, url);
      if (this.textures.custom) this.gl.deleteTexture(this.textures.custom);
      this.textures.custom = texture;
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  render(camera, modelMatrix, color, options = {mode: 'wireframe'}) {
    const gl = this.gl;
    const {program, uniforms: u} = this.programs[options.mode];
    const wire = options.mode === 'wireframe';
    gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(program);
    gl.uniformMatrix4fv(u.uModel, false, modelMatrix);
    gl.uniformMatrix4fv(u.uView, false, camera.viewMatrix);
    gl.uniformMatrix4fv(u.uProjection, false, camera.projectionMatrix);
    gl.uniform3fv(u.uColor, color);
    if (!wire) {
      gl.uniform3fv(u.uEye, camera.position);
      gl.uniform3fv(u.uLight, options.light);
      gl.uniform1f(u.uAmbient, options.ambient);
      gl.uniform1f(u.uDiffuse, options.diffuse);
      gl.uniform1f(u.uSpecular, options.specular);
      gl.uniform1f(u.uShine, options.shine);
      gl.uniform1i(u.uMapped, options.mapped);
      gl.uniform2fv(u.uRepeat, options.repeat);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.textures[options.texture]);
      gl.uniform1i(u.uTexture, 0);
      gl.activeTexture(gl.TEXTURE1);
      const environment = this.textures[options.environment];
      gl.bindTexture(gl.TEXTURE_2D, environment ?? this.textures.checker);
      gl.uniform1i(u.uEnvironment, 1);
      gl.uniform1f(u.uReflection, environment ? options.reflection : 0);
      gl.uniform1f(u.uTurn, (options.angle ?? 0) / 360);
      gl.uniform1f(u.uMetal, options.metal ?? 0);
      gl.activeTexture(gl.TEXTURE0);
    }
    this.mesh.draw(wire);
  }

  dispose() {
    this.mesh.dispose();
    for (const texture of Object.values(this.textures)) this.gl.deleteTexture(texture);
    for (const {program} of Object.values(this.programs)) this.gl.deleteProgram(program);
  }
}
