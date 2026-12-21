#version 300 es
precision highp float;
in vec3 vPosition, vNormal;
#include "surface.glsl"
#include "lighting.glsl"
void main() {
    outColor = surface(illuminate(vPosition, vNormal));
}
