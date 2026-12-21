#version 300 es
precision highp float;
in vec3 vPosition, vNormal;
#include "surface.glsl"
#include "lighting.glsl"
void main() {
    vec3 direction = reflect(normalize(vPosition - uEye), normalize(vNormal));
    outColor = surface(illuminate(vPosition, vNormal), direction);
}
