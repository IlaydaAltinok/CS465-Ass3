// Y is up. Duplicate the seams so each side has its own UV endpoint.
export function makeMesh({surface, x, y, z, latitude, longitude, ring, steps}) {
    const positions = [], normals = [], uvs = [], triangles = [], lines = [];
    const torus = surface === "toroid";
    const cols = 2 * steps, rows = torus ? 2 * steps : steps;
    // Snap trig roundoff to zero before fractional powers amplify it.
    function power(t, n) {
        return Math.abs(t) < 1e-12 ? 0 : Math.sign(t) * Math.abs(t) ** n;
    }
    for (let j=0; j<=rows; j++) {
        const v = j / rows;
        const a = (v - 0.5) * Math.PI * (torus ? 2 : 1);
        const c = power(Math.cos(a), latitude);
        // ring is major radius / tube radius. Keep outer extents fixed.
        const radius = torus ? (ring + c) / (ring + 1) : c;
        const height = y * power(Math.sin(a), latitude);
        // Dual exponents, scaled by the inverse axis lengths. At a cusp
        // the zero component selects the symmetric normal on the axis.
        const radialNormal = power(Math.cos(a), 2-latitude) * (torus ? ring+1 : 1);
        const ny = power(Math.sin(a), 2-latitude) / y;
        for (let i=0; i<=cols; i++) {
            const u = i / cols;
            const b = u * 2 * Math.PI;
            positions.push(x * radius * power(Math.cos(b), longitude),
                           height, z * radius * power(Math.sin(b), longitude));
            const nx = radialNormal * power(Math.cos(b), 2-longitude) / x;
            const nz = radialNormal * power(Math.sin(b), 2-longitude) / z;
            const length = Math.hypot(nx,ny,nz);
            normals.push(nx/length,ny/length,nz/length);
            uvs.push(1-u,v);
            if (i === cols || j === rows) continue;
            const k = j * (cols + 1) + i;
            const next = k + cols + 1;
            // Outward winding. Only one triangle per cell at each pole.
            if (torus || j > 0) triangles.push(k,next,k+1);
            if (torus || j < rows-1) triangles.push(k+1,next,next+1);
            lines.push(k,next);
            if (torus || j > 0) lines.push(k,k+1);
        }
    }
    return {
        positions: new Float32Array(positions), normals: new Float32Array(normals),
        texCoords: new Float32Array(uvs),
        indices: new Uint32Array(triangles), wireframeIndices: new Uint32Array(lines)
    };
}
