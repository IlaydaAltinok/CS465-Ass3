#version 300 es
layout(location=0) in vec3 aPosition;
uniform mat4 uModel, uView, uProjection;
void main() {
    gl_Position = uProjection * uView * uModel * vec4(aPosition, 1.0);
}
