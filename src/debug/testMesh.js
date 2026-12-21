// Temporary fixture for testing rendering independently of the superquadrics.
export function createTestSphere(steps) {
  const positions = [], uv = [], triangles = [], lines = [];
  const rows = steps / 2;
  for (let j = 0; j <= rows; j++) {
    const v = j / rows, lat = Math.PI * (v - 0.5), r = Math.cos(lat);
    for (let i = 0; i <= steps; i++) {
      const u = i / steps, angle = 2 * Math.PI * u;
      positions.push(r * Math.cos(angle), Math.sin(lat), -r * Math.sin(angle));
      uv.push(u, v);
      if (i === steps || j === rows) continue;
      const a = j * (steps + 1) + i, b = a + steps + 1;
      lines.push(a, b);
      if (j > 0) {
        lines.push(a, a + 1);
        triangles.push(a, a + 1, b);
      }
      if (j < rows - 1) triangles.push(b, a + 1, b + 1);
    }
  }
  return {
    positions: new Float32Array(positions), normals: new Float32Array(positions),
    texCoords: new Float32Array(uv), indices: new Uint32Array(triangles),
    wireframeIndices: new Uint32Array(lines)
  };
}
