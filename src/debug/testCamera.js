export function testCamera(aspect) {
  const scale = 2.6 * Math.min(1, aspect);
  return {
    position: new Float32Array([0,0,3.6]),
    viewMatrix: new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,-3.6,1]),
    projectionMatrix: new Float32Array([
      scale/aspect,0,0,0, 0,scale,0,0, 0,0,-101/99,-1, 0,0,-20/99,0
    ])
  };
}
