export function createMeshBuffers(gl) {
  const vao = gl.createVertexArray();
  const buffers = Array.from({length: 5}, () => gl.createBuffer());
  const fields = ['positions', 'normals', 'texCoords', 'indices', 'wireframeIndices'];
  const sizes = [3, 3, 2, 3, 2];
  const counts = [];
  gl.bindVertexArray(vao);
  for (let i = 0; i < 3; i++) {
    gl.bindBuffer(gl.ARRAY_BUFFER, buffers[i]);
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, sizes[i], gl.FLOAT, false, 0, 0);
  }
  gl.bindVertexArray(null);

  return {
    update(mesh) {
      const n = mesh.positions.length / 3;
      if (!Number.isInteger(n) || !n) throw Error('Invalid vertex count');
      fields.forEach((key, i) => {
        const data = mesh[key];
        const valid = i < 3
          ? data instanceof Float32Array && data.length === n * sizes[i] && data.every(Number.isFinite)
          : data instanceof Uint32Array && data.length % sizes[i] === 0 && data.every(v => v < n);
        if (!valid) throw Error('Invalid mesh field ' + key);
      });
      gl.bindVertexArray(vao);
      fields.forEach((key, i) => {
        const target = i < 3 ? gl.ARRAY_BUFFER : gl.ELEMENT_ARRAY_BUFFER;
        gl.bindBuffer(target, buffers[i]);
        gl.bufferData(target, mesh[key], gl.DYNAMIC_DRAW);
        counts[i] = mesh[key].length;
      });
      gl.bindVertexArray(null);
    },
    draw(wireframe) {
      const i = wireframe ? 4 : 3;
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffers[i]);
      gl.drawElements(wireframe ? gl.LINES : gl.TRIANGLES, counts[i], gl.UNSIGNED_INT, 0);
      gl.bindVertexArray(null);
    },
    dispose() {
      gl.deleteVertexArray(vao);
      buffers.forEach(buffer => gl.deleteBuffer(buffer));
    }
  };
}
