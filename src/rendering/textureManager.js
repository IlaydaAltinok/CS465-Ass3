export function textureURL(name) {
  const embedded = document.getElementById('texture-' + name);
  return embedded ? embedded.textContent : new URL('../../assets/textures/' + name + '.jpg', import.meta.url);
}

export async function loadImageTexture(gl, url, panorama = false) {
  const image = new Image();
  image.src = url;
  await image.decode();
  const limit = gl.getParameter(gl.MAX_TEXTURE_SIZE);
  if (!panorama && Math.max(image.naturalWidth, image.naturalHeight) > limit)
    throw Error('Image dimensions cannot exceed ' + limit + ' pixels per side.');
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  try {
    let source = image;
    if (panorama) {
      source = document.createElement('canvas');
      source.width = Math.min(2048, limit);
      source.height = source.width / 2;
      source.getContext('2d').drawImage(image, 0, 0, source.width, source.height);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.generateMipmap(gl.TEXTURE_2D);
    if (gl.getError() !== gl.NO_ERROR) throw Error('Could not upload the texture to the GPU.');
    return texture;
  } catch (error) {
    gl.deleteTexture(texture);
    throw error;
  } finally {
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  }
}

export async function loadMaterials(gl, textures) {
  const files = {earth: 'earth', marble: 'marble_01', wood: 'wood_table_001'};
  await Promise.all(Object.entries(files).map(async ([key, file]) => {
    const url = textureURL(file);
    textures[key] = await loadImageTexture(gl, url);
  }));
}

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
