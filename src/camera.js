export function createCamera(canvas, draw) {
    let yaw, pitch, panX, panY, distance, drag;
    const focal = 1 / Math.tan(Math.PI / 8);
    const clamp = (x,min,max) => Math.max(min,Math.min(max,x));
    function reset() {
        yaw = 0.65;
        pitch = 0.48;
        panX = panY = 0;
        distance = 6;
    }
    reset();

    canvas.oncontextmenu = e => e.preventDefault();
    canvas.onpointerdown = e => {
        if (!e.isPrimary) return;
        canvas.setPointerCapture(e.pointerId);
        drag = {id:e.pointerId, x:e.clientX, y:e.clientY, pan:e.shiftKey || e.button !== 0};
    };
    canvas.onlostpointercapture = e => {
        if (drag?.id === e.pointerId) drag = null;
    };
    canvas.onpointermove = e => {
        if (drag?.id !== e.pointerId) return;
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        drag.x = e.clientX;
        drag.y = e.clientY;
        if (drag.pan) {
            const scale = 2 * distance / (focal * Math.min(canvas.clientWidth,canvas.clientHeight));
            panX += dx * scale;
            panY -= dy * scale;
        } else {
            yaw -= dx * 0.009;
            pitch = clamp(pitch + dy * 0.009,-Math.PI/2,Math.PI/2);
        }
        draw();
    };
    canvas.addEventListener("wheel", e => {
        e.preventDefault();
        const delta = e.deltaY * (e.deltaMode === 0 ? 1 : 16);
        distance = clamp(distance * Math.exp(delta * 0.001),0.4,40);
        draw();
    }, {passive:false});

    function matrices() {
        const c = Math.cos(yaw), s = Math.sin(yaw);
        const p = Math.cos(pitch), q = Math.sin(pitch);
        // Rows are camera right, up and backward, stored column-major.
        const view = new Float32Array([
            c,-s*q,s*p,0,  0,p,q,0,  -s,-c*q,c*p,0,
            panX,panY,-distance,1
        ]);
        const near = 0.03, far = 100;
        const aspect = canvas.width / canvas.height;
        const f = focal * Math.max(1,aspect);
        const projection = new Float32Array([
            f/aspect,0,0,0,  0,f,0,0,
            0,0,(far+near)/(near-far),-1,  0,0,2*far*near/(near-far),0
        ]);
        // Invert the rigid view transform to locate the eye for lighting.
        const position = new Float32Array([
            s*p*distance - c*panX + s*q*panY,
            q*distance - p*panY,
            c*p*distance + s*panX + c*q*panY
        ]);
        return {viewMatrix:view, projectionMatrix:projection, position};
    }
    return {reset,matrices};
}
