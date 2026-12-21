uniform vec3 uColor;
uniform sampler2D uTexture;
uniform bool uMapped;
uniform vec2 uRepeat;
in vec2 vUV;
out vec4 outColor;

vec4 surface(vec2 lighting) {
    vec3 base = uColor;
    if (uMapped) base *= texture(uTexture, vUV * uRepeat).rgb;
    return vec4(base * lighting.x + vec3(lighting.y), 1.0);
}
