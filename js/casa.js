// Relevo real em WebGL2: 256 x 256 alturas medidas, com o chalé no meio. Gira com a rolagem e com o dedo.
const s = document.getElementById('serra');
if (s) {
  const tela = s.querySelector('canvas'), palco = s.querySelector('.serra-p'), pino = document.getElementById('pino'), txt = s.querySelector('.serra-t'), calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, N = 256, gl = tela.getContext('webgl2', { antialias: true, alpha: false });
  if (!gl) semGL(); else fetch(s.dataset.relevo).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => monta(new DataView(b))).catch(semGL);
  function semGL() { s.style.height = 'auto'; palco.style.cssText = 'position:relative;height:auto;padding-bottom:48px'; tela.remove(); txt.style.cssText = 'position:static;padding:48px var(--lado) 0'; s.querySelector('.serra-c').remove(); }
  function monta(dv) {
    const h = new Float32Array(N * N), v = new Float32Array(N * N * 3), n = new Float32Array(N * N * 3), ix = new Uint32Array((N - 1) * (N - 1) * 6), K = 1 / 9000 * 2 * 1.7;
    for (let i = 0; i < N * N; i++) h[i] = 867.25 + dv.getUint16(i * 2, true) / 10;
    const hc = h[128 * N + 128], at = (x, y) => h[Math.min(N - 1, Math.max(0, y)) * N + Math.min(N - 1, Math.max(0, x))];
    for (let y = 0, q = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, dx = (at(x + 1, y) - at(x - 1, y)) * K, dz = (at(x, y + 1) - at(x, y - 1)) * K, e = 4 / (N - 1), l = Math.hypot(dx, dz, e); v.set([x / (N - 1) * 2 - 1, h[i], y / (N - 1) * 2 - 1], i * 3); n.set([-dx / l, e / l, -dz / l], i * 3); if (x < N - 1 && y < N - 1) { ix.set([i, i + N, i + 1, i + 1, i + N, i + N + 1], q); q += 6; } }
    const sh = (t, c) => { const o = gl.createShader(t); gl.shaderSource(o, c); gl.compileShader(o); return o; }, p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, `#version 300 es
in vec3 a;in vec3 b;uniform mat4 m;uniform float hc,k;out float al;out vec3 nn;out vec2 q;void main(){al=a.y;nn=b;q=a.xz;gl_Position=m*vec4(a.x,(a.y-hc)*k,a.z,1.);}`));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, `#version 300 es
precision highp float;in float al;in vec3 nn;in vec2 q;uniform vec3 l;uniform float t;out vec4 o;
float li(float p,float w){float f=al/p,d=fwidth(f);float x=abs(fract(f-.5)-.5)/max(d,1e-5);return (1.-smoothstep(w-.5,w+.5,x))*(1.-smoothstep(.25,.6,d));}
void main(){vec3 n=normalize(nn);float s=clamp(dot(n,l),0.,1.);vec3 papel=vec3(.957,.961,.949),som=mix(vec3(.60,.65,.65),vec3(.40,.36,.40),t),luz=mix(vec3(.985,.985,.975),vec3(1.,.79,.46),t);vec3 c=mix(som,luz,smoothstep(.12,.92,s));
float g=max(li(20.,.55)*.55,li(100.,1.25));c=mix(c,vec3(.137,.161,.169),g);float r=length(q);c=mix(c,papel,smoothstep(.74,.99,r));o=vec4(c,1.);}`));
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return semGL(); gl.useProgram(p);
    const buf = (d, nome) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); const l = gl.getAttribLocation(p, nome); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 3, gl.FLOAT, false, 0, 0); }; buf(v, 'a'); buf(n, 'b');
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW); gl.enable(gl.DEPTH_TEST); gl.clearColor(.957, .961, .949, 1);
    const U = x => gl.getUniformLocation(p, x), um = U('m'), ul = U('l'), ut = U('t'); gl.uniform1f(U('hc'), hc); gl.uniform1f(U('k'), K);
    let W = 1, H = 1, giro = 0, pede = 0, pega = null; pino.hidden = false;
    const mede = () => { const d = Math.min(devicePixelRatio || 1, 2); W = palco.clientWidth; H = palco.clientHeight; tela.width = W * d; tela.height = H * d; gl.viewport(0, 0, tela.width, tela.height); quadro(); };
    const quadro = () => { if (!pede) pede = requestAnimationFrame(pinta); };
    function pinta() { pede = 0; const r = s.getBoundingClientRect(); if (r.bottom < 0) return; const f = calmo ? 0 : Math.min(1, Math.max(0, -r.top / (r.height - H))), e = f * f * (3 - 2 * f), em = W < 861;
      const a = -.55 + e * 1.9 + giro, el = .62 - e * .16, di = (em ? 3.1 : 2.35) - e * (em ? 1.9 : 1.45), asp = W / H, fo = 1 / Math.tan(.36), sx = em ? 0 : .42 * (1 - e * .7), sy = em ? -.3 + e * .1 : -.16;
      const ca = Math.cos(a), sa = Math.sin(a), ce = Math.cos(el), se = Math.sin(el), fx = fo / asp, z0 = .02, z1 = 9, A = (z1 + z0) / (z0 - z1), B = 2 * z1 * z0 / (z0 - z1);
      // visão = recua(di) * inclina(el) * gira(a); depois a perspectiva, com o centro deslocado na tela
      const R = [[ca, 0, sa], [se * sa, ce, -se * ca], [-ce * sa, se, ce * ca]], m = new Float32Array(16);
      for (let c = 0; c < 3; c++) { const x = R[0][c], y = R[1][c], z = R[2][c]; m[c * 4] = fx * x - sx * z; m[c * 4 + 1] = fo * y - sy * z; m[c * 4 + 2] = A * z; m[c * 4 + 3] = -z; } m[12] = sx * di; m[13] = sy * di; m[14] = -A * di + B; m[15] = di;
      const la = 1.9 - f * 3.6, lh = .75 - e * .42, ln = Math.hypot(Math.sin(la), lh, .35); gl.uniform3f(ul, Math.sin(la) / ln, lh / ln, -.35 / ln); gl.uniform1f(ut, e); gl.uniformMatrix4fv(um, false, m); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.drawElements(gl.TRIANGLES, ix.length, gl.UNSIGNED_INT, 0);
      pino.style.transform = `translate(${(m[12] / m[15] * .5 + .5) * W}px,${(.5 - m[13] / m[15] * .5) * H}px)`; s.querySelector('.serra-c').style.opacity = txt.style.opacity = 1 - Math.min(1, Math.max(0, (f - .28) / .2)); }
    tela.addEventListener('pointerdown', e => { pega = { x: e.clientX, g: giro }; tela.setPointerCapture(e.pointerId); }); tela.addEventListener('pointermove', e => { if (pega) { giro = pega.g + (e.clientX - pega.x) / W * 3.2; quadro(); } }); for (const x of ['pointerup', 'pointercancel']) tela.addEventListener(x, () => { pega = null; });
    if (calmo) s.style.height = '100svh'; mede(); addEventListener('resize', mede); addEventListener('scroll', quadro, { passive: true });
  }
}
