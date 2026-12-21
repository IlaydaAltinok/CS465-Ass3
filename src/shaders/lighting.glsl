uniform vec3 uEye, uLight;
uniform float uAmbient, uDiffuse, uSpecular, uShine;

// x modulates the surface color, y is the white reflection.
vec2 illuminate(vec3 position, vec3 normal) {
    vec3 N = normalize(normal);
    vec3 L = normalize(uLight - position);
    vec3 V = normalize(uEye - position);
    float diffuse = max(dot(N, L), 0.0);
    float highlight = 0.0;
    if (diffuse > 0.0) {
        float alignment = max(dot(reflect(-L, N), V), 0.0);
        highlight = pow(alignment, uShine);
    }
    return vec2(uAmbient + uDiffuse * diffuse, uSpecular * highlight);
}
