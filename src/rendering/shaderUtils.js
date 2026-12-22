async function shaderText(path) {
  const embedded = document.getElementById('shader-' + path);
  if (embedded) return embedded.textContent;
  const response = await fetch(new URL('../shaders/' + path, import.meta.url));
  if (!response.ok) throw Error(path + ' HTTP ' + response.status);
  return response.text();
}

async function source(path) {
  let code = await shaderText(path);
  for (const [directive, file] of code.matchAll(/^#include "([a-z]+\.glsl)"$/gm)) {
    code = code.replace(directive, await source(file));
  }
  return code;
}

export async function loadProgram(gl, name) {
  const paths = [name + '.vert', name + '.frag'];
  const sources = await Promise.all(paths.map(source));
  const program = gl.createProgram();
  try {
    for (const [i, type] of [gl.VERTEX_SHADER, gl.FRAGMENT_SHADER].entries()) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, sources[i]);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader); // Released once detached or the program is deleted.
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
        throw Error(paths[i] + ' ' + gl.getShaderInfoLog(shader));
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw Error(gl.getProgramInfoLog(program));
    return program;
  } catch (error) {
    gl.deleteProgram(program);
    throw error;
  }
}
