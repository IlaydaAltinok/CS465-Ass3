uniform vec3 uColor;
uniform sampler2D uTexture;
uniform bool uMapped;
uniform vec2 uRepeat;
in vec2 vUV;
out vec4 outColor;

uniform sampler2D uEnvironment;
uniform float uReflection, uTurn, uMetal;

vec4 surface(vec2 lighting, vec3 direction) {
    vec3 base = uColor;
    if (uMapped) base *= texture(uTexture, vUV * uRepeat).rgb;
    vec3 lit = base * lighting.x + vec3(lighting.y);
    if (uReflection > 0.0) {
        vec3 r = normalize(direction);
        const float pi = 3.14159265;
        vec2 uv = vec2(atan(r.z, r.x) / (2.0*pi) + 0.5 + uTurn,
                       asin(clamp(r.y, -1.0, 1.0)) / pi + 0.5);
        // Correct the longitude derivative where the panorama wraps.
        vec2 dx = dFdx(uv), dy = dFdy(uv);
        dx.x -= round(dx.x);
        dy.x -= round(dy.x);
        vec3 env = textureGrad(uEnvironment, uv, dx, dy).rgb;
        lit = mix(lit, env * mix(vec3(1.0), base, uMetal), uReflection);
    }
    return vec4(lit, 1.0);
}
