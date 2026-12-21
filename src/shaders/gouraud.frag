#version 300 es
precision highp float;
in vec2 vLighting;
in vec3 vReflection;
#include "surface.glsl"

void main() {
    outColor = surface(vLighting, vReflection);
}
