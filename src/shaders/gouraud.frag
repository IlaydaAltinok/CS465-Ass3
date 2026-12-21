#version 300 es
precision highp float;
in vec2 vLighting;
#include "surface.glsl"

void main() {
    outColor = surface(vLighting);
}
