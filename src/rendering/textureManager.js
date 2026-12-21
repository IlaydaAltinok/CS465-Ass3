// Generate seamless textures once, including mip levels for distant texels.
export function createTextures(gl) {
  const size = 256;
  function create(pattern) {
    const data = new Uint8Array(size * size * 4);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const value = pattern(x / size, y / size);
        data.set([value, value, value, 255], 4 * (y * size + x));
      }
    }
    const texture = gl.createTexture();
    const target = gl.TEXTURE_2D;
    gl.bindTexture(target, texture);
    gl.texImage2D(target, 0, gl.RGBA, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
    gl.texParameteri(target, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(target, gl.TEXTURE_WRAP_T, gl.REPEAT);
    gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(target, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.generateMipmap(target);
    return texture;
  }
  const tau = 2 * Math.PI;
  return {
    checker: create((u, v) => (Math.floor(u * 8) + Math.floor(v * 8)) % 2 ? 76 : 255),
    waves: create((u, v) => 165 + 90 * Math.cos(tau * 6 * v + 2 * Math.sin(tau * 3 * u)))
  };
}
