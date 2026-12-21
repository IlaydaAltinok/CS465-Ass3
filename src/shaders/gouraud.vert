#version 300 es
layout(location=0) in vec3 aPosition;
layout(location=1) in vec3 aNormal;
layout(location=2) in vec2 aTexCoord;
uniform mat4 uModel, uView, uProjection;
out vec2 vUV;
out vec2 vLighting;
out vec3 vReflection;
#include "lighting.glsl"
void main() {
    vec4 world = uModel * vec4(aPosition, 1.0);
    vec3 normal = normalize(transpose(inverse(mat3(uModel))) * aNormal);
    vLighting = illuminate(world.xyz, normal);
    vReflection = reflect(normalize(world.xyz - uEye), normal);
    vUV = aTexCoord;
    gl_Position = uProjection * uView * world;
}
