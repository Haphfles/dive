// Jellyfish. Three things make them: a bell of clear gel that light enters, wanders in and leaves again; arms and tentacles that hang on a real line through the water; and a soft body that dents, wobbles and tumbles when something touches it.
import * as THREE from 'three';
import { U, SEA } from './sea.js';
import { random } from './bed.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (x, a, b) => x < a ? a : x > b ? b : x, TAU = Math.PI * 2, f5 = x => x.toFixed(5);
// R: half the width of the bell, H: how tall for its width, gel: thickness in the middle, long: the longest arm, rate: speed of the beat, kick: how hard one beat pushes (m/s), grip: how far the rim closes
export const SHAPE = {
  moon: { R: .12, H: .40, gel: .030, long: .22, rate: 2.3, kick: .135, grip: .20 },
  compass: { R: .12, H: .66, gel: .020, long: .78, rate: 2.9, kick: .15, grip: .30 },
  lion: { R: .25, H: .42, gel: .050, long: 2.1, rate: 1.6, kick: .17, grip: .24 },
};
const NC = 10, WIDE = 12, ROWS = 64, DATA = new Float32Array(WIDE * ROWS * 4), TEX = new THREE.DataTexture(DATA, WIDE, ROWS, THREE.RGBAFormat, THREE.FloatType), uH = { value: 800 };
TEX.minFilter = TEX.magFilter = THREE.NearestFilter; TEX.needsUpdate = true;
export const jellyView = h => { uH.value = h; };
// one beat: a quick squeeze, then a slow opening
const beat = x => { const f = (x / TAU % 1 + 1) % 1, s = t => t * t * (3 - 2 * t); return f < .3 ? s(f / .3) : 1 - s((f - .3) / .7); };

// ---------------------------------------------------------------- shape
export function jelly(kind, lite) {
  const S = SHAPE[kind], { R, H, gel } = S, P = [], N = [], T = [], K = [], B = [], I = []; let n = 0; const r = random(kind.length * 7), v = (p, q, u, w, k, b) => { P.push(...p); N.push(...q); T.push(u, w); K.push(...k); B.push(...b); return n++; };
  const notch = (a, t) => { const k = t * t * t; return kind === 'moon' ? 1 - .022 * k * (.5 + .5 * Math.cos(a * 8)) : kind === 'compass' ? 1 - .07 * k * k * Math.pow(Math.abs(Math.sin(a * 16)), 1.5) : 1 - .20 * k * Math.pow(1 - Math.abs(Math.sin(a * 4)), 3) - .08 * k * Math.pow(1 - Math.abs(Math.sin(a * 8)), 4); };
  const thick = t => gel * Math.pow(Math.max(0, 1 - t * t), .7) + R * .006, end = { moon: 1.30, compass: 1.60, lion: 1.36 }[kind], wideAt = Math.sin(Math.min(end, 1.5708)), outer = (a, t) => { const q = Math.sin(t * end) / wideAt * R * notch(a, t), y = (Math.cos(t * end) - Math.cos(end) * .6) * H / (1 - Math.cos(end) * .6) * R; return [Math.cos(a) * q, y, Math.sin(a) * q]; };
  const under = (a, t) => { const p = outer(a, t); p[1] -= thick(t) * .85; const c = 1 - .05 * (1 - t); p[0] *= c; p[2] *= c; return p; };
  const shell = (f, k) => { const rings = lite ? 13 : 22, sg = lite ? 48 : 96, s0 = n; for (let i = 0; i <= rings; i++) for (let j = 0; j <= sg; j++) { const t = Math.pow(i / rings, .85), a = j / sg * TAU, e = .01, p = f(a, t), u = f(a, Math.min(1, t + e)), w = f(a, Math.max(.0, t - e)), m = V(u[0] - w[0], u[1] - w[1], u[2] - w[2]), q = m.cross(V(-Math.sin(a), 0, Math.cos(a))).normalize(); if (q.y < 0 && t < .6) q.negate(); if (i === 0) q.set(0, 1, 0); v(p, [q.x, q.y, q.z], j / sg, t, [k, thick(t), t], [0, 0, 0, 0]); } for (let i = 0; i < rings; i++) for (let j = 0; j < sg; j++) { const a = s0 + i * (sg + 1) + j, b = a + sg + 1; I.push(a, a + 1, b, b, a + 1, b + 1); } };
  // a strand hangs from the bell. share: how much of the longest line it has, w: half width, across: how many corners wide
  const strand = (k, a, t, share, w, seg, cols) => { const p = under(a, t), id = r(); let old = 0; for (let i = 0; i <= seg; i++) { const s = i / seg, first = n; for (let c = 0; c <= cols; c++) v(p, [Math.cos(a), 0, Math.sin(a)], a / TAU, s, [k, gel, t], [share, w, id, c / cols * 2 - 1]); if (i) for (let c = 0; c < cols; c++) I.push(old + c, old + c + 1, first + c, first + c, old + c + 1, first + c + 1); old = first; } };
  shell(under, 1);
  if (kind === 'moon') { for (let i = 0; i < 4; i++) strand(2, i * TAU / 4, .06, .92, R * .13, lite ? 18 : 34, 4); const m = lite ? 110 : 220; for (let i = 0; i < m; i++) strand(3, (i + r() * .6) / m * TAU, .985, .14 + r() * .10, .00036, 5, 1); }
  if (kind === 'compass') { for (let i = 0; i < 4; i++) strand(2, i * TAU / 4, .12, .78 + r() * .22, R * .17, lite ? 44 : 90, 4); for (let i = 0; i < 24; i++) strand(3, (i + .5) / 24 * TAU, .96, .55 + r() * .4, .0011, lite ? 16 : 24, 1); }
  if (kind === 'lion') { for (let i = 0; i < 8; i++) strand(2, (i + r() * .4) * TAU / 8, .16 + (i % 2) * .10, .30 + r() * .22, R * .20, lite ? 24 : 44, 4); const m = lite ? 13 : 26; for (let g = 0; g < 8; g++) for (let i = 0; i < m; i++) strand(3, (g + .5 + (r() - .5) * .62) / 8 * TAU, .52 + r() * .30, .35 + r() * .65, .0009 + r() * .0006, lite ? 14 : 22, 1); }
  shell(outer, 0);
  const g = new THREE.BufferGeometry(), put = (name, A, k) => g.setAttribute(name, new THREE.Float32BufferAttribute(A, k)); put('position', P, 3); put('normal', N, 3); put('uv', T, 2); put('aK', K, 3); put('aB', B, 4); g.setIndex(I);

  const LOOK = {
    // nearly clear, a breath of blue milk in it; four violet rings; fine canals running out and forking
    moon: `vec3 organ = vec3(.86, .50, .80); float an = (fract(vUv.x * 4. + .5) - .5) * 1.5708; vec2 q = vec2(cos(an), sin(an)) * t - vec2(.345, 0.); float ql = length(q), ring = abs(ql - .126 - .007 * sin(atan(q.y, q.x) * 9. + 1.3 * sin(atan(q.y, q.x) * 4.))), gap = smoothstep(-.118, -.055, q.x);
      float halo = exp(-ring * ring * 110.) * gap; A = mix(vec3(.70, .84, .97), vec3(.92, .58, .90), halo * .65); tau = vTh * 3.9 / nv + .024 / nv; if (vK > .5) tau *= .55;
      if (vK > .5 && vK < 1.5) { float g = smoothstep(.046, .004, ring) * gap; A = mix(A, organ, g); tau += g * (.45 + .35 * texture2D(uN, vec2(atan(q.y, q.x) * .8, ql * 3.)).b); float u16 = vUv.x * 16., l1 = abs(fract(u16) - .5) / 16., l2 = abs(fract(u16 * 2. + .5) - .5) / 32., l3 = abs(fract(u16 * 4.) - .5) / 64.; float w = .00042 / max(t, .2), c = smoothstep(w * 2.4, w * .4, l1) * smoothstep(.40, .5, t) + smoothstep(w * 2., w * .3, l2) * smoothstep(.55, .68, t) + smoothstep(w * 1.7, w * .3, l3) * smoothstep(.72, .84, t); tau += .20 * min(c, 1.) * smoothstep(1., .93, t); A = mix(A, vec3(.95, .80, .96), min(c, 1.) * .6); tau += .22 * smoothstep(.965, 1., t); }
      if (vK > 1.5) { A = vK > 2.5 ? vec3(.92, .84, .98) : mix(vec3(.90, .74, .94), vec3(.88, .90, .99), vE); tau = vK > 2.5 ? .55 * vF : (.045 + .15 * vE * vE) / max(nv, .35); }`,
    // amber glass with sixteen brown rays
    compass: `float v16 = abs(fract(vUv.x * 16.) - .5) * 2., arm = abs(v16 - clamp((t - .30) * 1.05, 0., 1.)), k = smoothstep(.17, .07, arm) * smoothstep(.26, .36, t) * smoothstep(.97, .90, t) + smoothstep(.16, .12, t) + smoothstep(.925, .955, t); k = min(k, 1.); float halo = exp(-arm * arm * 16.) * smoothstep(.15, .5, t) + exp(-t * t * 22.);
      A = mix(vec3(.98, .84, .58), vec3(.94, .55, .25), min(halo, 1.) * .55); tau = vTh * 7. / nv + .055 / nv; if (vK < .5) { A = mix(A, vec3(.50, .17, .05), k * .92); tau += k * .85; } else tau += .05;
      if (vK > 1.5) { A = vK > 2.5 ? vec3(.86, .48, .26) : mix(vec3(.96, .66, .42), vec3(1., .90, .74), vE); tau = vK > 2.5 ? .9 * vF : (.20 + .42 * vE * vE) / max(nv, .35); }`,
    // a red heart inside honey-coloured gel
    lion: `float fold = .5 + .5 * cos(vUv.x * 201.06), in1 = smoothstep(.80, .25, t); A = mix(vec3(.96, .54, .28), vec3(.78, .14, .06), in1); tau = vTh * 7. / nv + .07 / nv; if (vK > .5) { tau += .30 * in1 + .22 * fold * smoothstep(.35, .55, t) * smoothstep(.97, .80, t); A = mix(A, vec3(.74, .13, .05), in1 * .6); }
      if (vK > 1.5) { A = vK > 2.5 ? mix(vec3(.90, .34, .16), vec3(.97, .68, .42), fract(vSeed * 7.3)) : mix(vec3(.62, .10, .06), vec3(.95, .38, .20), vE); tau = vK > 2.5 ? .62 * vF : (.26 + .5 * vE * vE) / max(nv, .35); }`,
  }[kind];
  const gather = { moon: .25, compass: .55, lion: -.22 }[kind], sway = { moon: .018, compass: .050, lion: .13 }[kind];
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { ...U, uJ: { value: TEX }, uH },
    vertexShader: `precision highp float; precision highp sampler2D; uniform sampler2D uJ; uniform float uT, uH; uniform vec3 uCam; attribute vec3 aK; attribute vec4 aB, aI; varying vec3 vP, vN; varying vec2 vUv; varying float vK, vTh, vE, vF, vSeed;
      const float R = ${f5(R)}; int row; vec3 dent, shear; float sq;
      vec4 J(int i){ return texelFetch(uJ, ivec2(i, row), 0); }
      float beat(float x){ float f = fract(x / 6.28318); return f < .3 ? smoothstep(0., .3, f) : 1. - smoothstep(.3, 1., f); }
      // where a point of the bell is now. t: 0 the crown, 1 the rim; the squeeze runs from the crown out, so the rim follows late
      vec3 soft(vec3 p, float t){ float b = beat(aI.x - t * .75), k = t * t; p.xz *= 1. - b * (.05 + ${f5(S.grip)} * k); p.y += b * (.11 - .30 * k * t) * R; p.y += .05 * R * k * sin(aI.x - t * 2.6);
        float a = atan(p.z, p.x + 1e-6); p.xz *= mix(1., sq * (1. + (1. - sq) * .55 * cos(a * 8.) * k), smoothstep(0., .5, t)); p.y *= 1. + (1. - sq) * .7; p += shear * k;
        float m = length(dent); if (m > 1e-5) { vec3 n = dent / m, c = vec3(0., .12 * R, 0.); float h = dot(p - c, n), e = h - (R * .95 - m); e = .5 * (e + sqrt(e * e + R * R * .03)) * smoothstep(0., .12 * R, m); p += (p - c - n * h) * (m / R) * .22; p -= n * e; } return p; }
      vec3 line(float u, out vec3 d){ float x = clamp(u, 0., .999) * ${NC - 1}.; int i = int(x); float f = x - float(i); vec3 a = J(max(i - 1, 0)).xyz, b = J(i).xyz, c = J(i + 1).xyz, e = J(min(i + 2, ${NC - 1})).xyz, k1 = (c - a) * .5, k2 = a - 2.5 * b + 2. * c - .5 * e, k3 = (e - a) * .5 + 1.5 * (b - c); d = k1 + f * (2. * k2 + 3. * f * k3); return b + f * (k1 + f * (k2 + f * k3)); }
      void main(){ row = int(aI.y + .5); vec4 j1 = J(${NC}), j2 = J(${NC + 1}); dent = j1.xyz; shear = j2.xyz; sq = j2.w; vK = aK.x; vTh = aK.y; vUv = uv; vE = abs(aB.w); vF = 1.; vSeed = aB.z; mat4 M = modelMatrix * instanceMatrix; vec3 n = normal; vec4 w;
        if (vK < 1.5) { float a = uv.x * 6.28318, t = aK.z, e = R * .02; vec3 ta = vec3(-sin(a), 0., cos(a)), tm = normalize(cross(ta, normal)), p = soft(position, t), d1 = soft(position + ta * e, t) - p, d2 = soft(position + tm * e, clamp(t + e / (R * 1.3) * sign(dot(tm, vec3(cos(a), 0., sin(a)))), 0., 1.)) - p; n = cross(d1, d2); n *= sign(dot(n, normal) + 1e-9); w = M * vec4(p, 1.); }
        else { float s = uv.y, sd = aB.z * 6.28318; vec3 at = soft(position, aK.z), d, q = line(s * aB.x, d) - J(0).xyz; vec3 p = mix(at, position, s * .7) + q; p.xz -= position.xz * (${f5(gather)} * s); p += vec3(sin(uT * .9 + sd * 3. - s * 6.), .3 * sin(uT * .6 + sd * 5.), cos(uT * .7 + sd * 7. - s * 5.)) * s * (aB.x * ${f5(sway)}); p.y += .10 * R * sin(aI.x - 1.6 - s * 5.) * (1. - s);
          if (vK < 2.5) { float tw = sd + s * 2.6 + uT * .05, W = aB.y * (.12 + 1.15 * sin(3.1416 * pow(s * .92 + .05, .6))) * (1. - s * .55), c = aB.w; vec3 S = vec3(cos(tw), 0., sin(tw)), B2 = vec3(-S.z, 0., S.x); float fr = s * aB.x * ${f5(S.long / R * 7.5)} + sd; p += S * c * W * (1. + .18 * sin(fr * 1.7)) + (B2 * sin(fr + c * 1.6 - uT * .8) + vec3(0., .4, 0.) * cos(fr * 1.3 + c)) * W * .42 * c * c * sign(c + .001); w = M * vec4(p, 1.); }
          else { w = M * vec4(p, 1.); vec3 e = w.xyz - uCam; float px = length(e) * 1.3 / (projectionMatrix[1][1] * uH), W0 = aB.y * (1. - .65 * s) * (1. + .5 * pow(max(sin(s * 90. + sd), 0.), 6.)), W = max(W0, px); vF = W0 / W * (1. - s * s * .6); vec3 sd1 = normalize(cross(mat3(M) * d + vec3(1e-5, 1e-5, 0.), e)); w.xyz += sd1 * W * aB.w; n = -e; } }
        vP = w.xyz; vN = vK > 2.5 ? n : mat3(M) * n; gl_Position = projectionMatrix * viewMatrix * w; if (j1.w > .5) gl_Position.z = (gl_Position.z + gl_Position.w) * .04 - gl_Position.w; }`,
    fragmentShader: `${SEA} varying vec3 vP, vN; varying vec2 vUv; varying float vK, vTh, vE, vF, vSeed;
      void main(){ vec3 v = vP - uCam; float l = length(v), t = vUv.y; v /= max(l, .001); vec3 N = vK > 1.5 && vK < 2.5 ? normalize(cross(dFdx(vP), dFdy(vP)) + 1e-9) : normalize(vN); float nv = max(abs(dot(N, v)), .13), deep = max(-vP.y, 0.);
        // A: the colour light takes on each time it is scattered. tau: how much stuff the line of sight goes through
        vec3 A = vec3(.8); float tau = .1, lace = 0.; if (vK > 1.5 && vK < 2.5) lace = texture2D(uN, vec2(vSeed * 3.1 + vUv.y * ${kind === 'moon' ? '1.1' : '2.6'}, vSeed + vE * .16)).g; ${LOOK} if (vK > 1.5 && vK < 2.5) { tau *= .35 + 1.5 * smoothstep(.30, .75, lace); A = mix(A, A * A, .5 * smoothstep(.6, .3, lace)); tau *= 1. - smoothstep(.8, 1., vUv.y); }
        float gN = net(vP), mu = dot(v, WS), hg = .75 / pow(1.25 - mu, 1.5), out1 = dot(N, WS), full = 1. - exp(-tau);
        // sunlight: from where it enters the body to here it has crossed some gel, more on the side away from the sun, and lost the colours the gel does not pass on
        float way = vK < 1.5 ? tau * .7 / max(abs(out1), .3) + .55 * smoothstep(.35, -.7, out1) + .25 : tau * .6 + .45; vec3 f = exp(-EAT * .62 * deep), sun = vec3(2.15, 1.98, 1.65) * uLw * f * mix(1., gN, .80 * exp(-deep * .045)), pass = exp(-(1. - A) * way * 1.5);
        // scattered once (strong when the sun is behind it), then light that has bounced about so long that it comes from everywhere, deeper in colour each time
        vec3 S = A * pass * sun * (.07 + .20 * hg) + A * A * (sun * .10 + vec3(.07, .13, .125) * uLg * f);
        vec3 c = S * full; if (vK < 1.5) { float edge = pow(1. - nv, 3.); c += A * pass * sun * edge * (.02 + .035 * hg); c += f * uLw * vec3(.34, .36, .34) * pow(max(dot(N, normalize(WS - v)), 0.), 110.) * gN * (1. - vK); }
        if (uOn > 0.) { vec3 td = vP - uCam - uTp; float tl = length(td), b = spot(td / max(tl, .01)); /* the lamp shines into it and it fills with light */ c += uOn * mix(1., uTo, .22) * b * full * A * A * (.25 + .60 * A) * (.35 + .65 * smoothstep(.3, 2.5, tl)) * vec3(1.25, 1.17, 1.02) * exp(-EAT * l * .9) / (1. + tl * tl * .07); }
        // put it over the open water the way light adds up, not the way paint does
        float m = exp(-uMurk * l) * (1. - .9 * smoothstep(9., 25., l)), T = mix(1., exp(-tau), m); c *= exp(-EAT * .55 * l) * m; vec3 wat = glow(v, max(-uCam.y, 0.)), bm = shaft(v, l), o = tone(wat * T + c + bm) - tone(wat + bm) * T; gl_FragColor = vec4(max(o, 0.), 1. - T); }` });
  m.userData.soft = true; return { g, m };
}

// ---------------------------------------------------------------- body
const up = V(), C = V(), d = V(), a = V(), b1 = V(), pt = V(), root = V(), hit = V(), want = V(), Q = new THREE.Quaternion(), IQ = new THREE.Quaternion(), still = V();
const fresh = c => ({ v: V(), w: V(), dent: V(), dv: V(), sh: V(), sv: V(), f: V(), p: V(c.x, c.y, c.z), b: beat(c.ph), sq: 1, near: 0, X: null, O: null });
export const bellOf = c => SHAPE[c.s.id].R * c.size;
// what the hoop, the handle and the netting touch. rig: { on, ring, c, n, r, v, a, b }
const closest = (rig, p, o, k) => { if (k === 0) { if (!rig.ring) return false; o.copy(p).sub(rig.c); o.addScaledVector(rig.n, -o.dot(rig.n)); const l = o.length(); if (l < 1e-4) return false; o.multiplyScalar(rig.r / l).add(rig.c); return true; } o.copy(rig.b).sub(rig.a); const t = clamp(a.copy(p).sub(rig.a).dot(o) / o.lengthSq(), 0, 1); o.multiplyScalar(t).add(rig.a); return true; };
// env: { g: seabed height, sx, sz: swell, clock, rig, D: diver }. held: it is in the net, which says where it is
export function jellyStep(c, dt, env, held = false) {
  const S = SHAPE[c.s.id], R = S.R * c.size, j = c.j ||= fresh(c), T = env.clock, rig = env.rig; dt = Math.min(dt, .05); if (!c.q) c.q = new THREE.Quaternion().setFromEuler(new THREE.Euler((Math.random() - .5) * .9, c.yaw, (Math.random() - .5) * .9));
  up.set(0, 1, 0).applyQuaternion(c.q); c.ph += dt * S.rate * (1 + Math.min(1, j.w.length() * .25)); const b = beat(c.ph), push = Math.max(0, b - j.b); j.b = b; want.set(0, 0, 0); j.near = 0;
  if (held) { a.set(c.x, c.y, c.z); j.v.lerp(b1.copy(a).sub(j.p).divideScalar(Math.max(dt, .004)).clampLength(0, 4), Math.min(1, dt * 12)); j.p.copy(a); j.w.set(0, 0, 0); j.near = 1; want.addScaledVector(j.f, 1.2).clampLength(0, R * .3); }
  else {
    j.v.addScaledVector(up, push * S.kick); j.v.y -= .052 * dt; if (c.y < env.g + .5 + S.long * .5 * c.size) j.v.y += dt * .13; if (c.y > -.9) j.v.y -= dt * .16; j.v.multiplyScalar(Math.exp(-dt * 1.15));
    // it likes to swim upwards, leaning a little this way and that
    a.set(Math.sin(T * .13 + c.hx) * .42, 1, Math.cos(T * .11 + c.hz) * .42).normalize(); j.w.addScaledVector(b1.crossVectors(up, a), dt * .55); j.w.multiplyScalar(Math.exp(-dt * .95)).clampLength(0, 3.5);
    C.set(c.x, c.y, c.z).addScaledVector(up, R * .12);
    if (rig && rig.on) { const far = d.copy(C).sub(rig.c).length(); if (far < 1.3 + R) { j.near = 1;
      // the net drags water along with it, and the water takes the jellyfish
      const pull = Math.exp(-((far / (.30 + R)) ** 2)); a.copy(rig.v).sub(j.v); j.v.addScaledVector(a, Math.min(.5, dt * 2.6 * pull)); j.w.addScaledVector(b1.crossVectors(rig.v, d).negate(), dt * 2.2 * pull);
      for (let k = 0; k < 2; k++) if (closest(rig, C, pt, k)) { d.copy(pt).sub(C); const l = d.length(), r = R * .95 + .012; if (l < r && l > 1e-4) { const pen = r - l; d.divideScalar(l); want.addScaledVector(d, Math.min(pen, R * .8)); a.copy(rig.v).sub(j.v); const vn = a.dot(d); if (vn < 0) j.v.addScaledVector(d, vn * Math.min(1, dt * 16)); j.v.addScaledVector(d, -pen * dt * 34); j.w.addScaledVector(b1.crossVectors(d, a), dt * 9); } }
      if (j.f.lengthSq() > 1e-10) { j.v.addScaledVector(j.f.clampLength(0, .25), dt * 42); want.addScaledVector(j.f, -1.1); } } }
    if (env.D) { d.set(c.x - env.D.x, c.y - env.D.y, c.z - env.D.z); const l = d.length(); if (l < .55 + R) j.v.addScaledVector(d, dt * 3 * (.55 + R - l) / (l + .05)); }
    j.v.clampLength(0, 2); c.x += (j.v.x + env.sx * .3 + .04) * dt; c.y += j.v.y * dt; c.z += (j.v.z + env.sz * .3 - .025) * dt; const wl = j.w.length(); if (wl > 1e-5) c.q.premultiply(Q.setFromAxisAngle(a.copy(j.w).divideScalar(wl), wl * dt)).normalize(); up.set(0, 1, 0).applyQuaternion(c.q);
  }
  j.f.set(0, 0, 0); want.clampLength(0, R * .85);
  // gel: it gives at once, then wobbles back three or four times
  const spring = (x, v, to, k, damp) => { const n = Math.max(1, Math.ceil(dt / .012)), h = dt / n; for (let i = 0; i < n; i++) { v.addScaledVector(a.copy(to).sub(x), k * h); v.multiplyScalar(Math.exp(-damp * h)); x.addScaledVector(v, h); } }; spring(j.dent, j.dv, want, want.lengthSq() > 1e-8 ? 620 : 210, want.lengthSq() > 1e-8 ? 16 : 4.2); j.dent.clampLength(0, R * .85); want.copy(j.v).multiplyScalar(-.16).clampLength(0, R * .55); spring(j.sh, j.sv, want, 95, 4.5); const sq = held ? Math.min(1, .205 / R) : 1; j.sq += (sq - j.sq) * Math.min(1, dt * 5);
  // the line all arms hang on
  const seg = S.long * c.size / (NC - 1); root.set(c.x, c.y, c.z); if (!j.X || d.set(j.X[0], j.X[1], j.X[2]).distanceTo(root) > 1.5) { j.X = new Float32Array(NC * 3); for (let i = 0; i < NC; i++) { j.X[i * 3] = root.x - up.x * seg * i; j.X[i * 3 + 1] = root.y - up.y * seg * i; j.X[i * 3 + 2] = root.z - up.z * seg * i; } j.O = j.X.slice(); }
  const X = j.X, O = j.O, keep = Math.exp(-dt * 3.6), jx = -up.x * push * .010, jy = -up.y * push * .010, jz = -up.z * push * .010; X[0] = root.x; X[1] = root.y; X[2] = root.z;
  for (let i = 1; i < NC; i++) { const k = i * 3, x = X[k], y = X[k + 1], z = X[k + 2], s = i / NC; let nx = x + (x - O[k]) * keep + env.sx * .3 * dt * .6 + jx, ny = y + (y - O[k + 1]) * keep - .11 * dt * dt * 6 + jy, nz = z + (z - O[k + 2]) * keep + env.sz * .3 * dt * .6 + jz; nx += Math.sin(T * .8 + i * .9 + c.hx) * .010 * s * dt; nz += Math.cos(T * .7 + i * .8 + c.hz) * .010 * s * dt; O[k] = x; O[k + 1] = y; O[k + 2] = z;
    if (rig && rig.on && j.near) { hit.set(nx, ny, nz); const q = Math.exp(-((d.copy(hit).sub(rig.c).length() / .32) ** 2)) * Math.min(1, dt * (held ? 0 : 1)) * .5; nx += rig.v.x * q; ny += rig.v.y * q; nz += rig.v.z * q; if (!held) for (let e = 0; e < 2; e++) if (closest(rig, hit, pt, e)) { d.copy(hit).sub(pt); const l = d.length(); if (l < .035 && l > 1e-5) { const o = (.035 - l) / l; nx += d.x * o; ny += d.y * o; nz += d.z * o; } } }
    // keep the length; the line leaves the bell straight down, and never kinks: each bit would rather go on the way the last one went
    let ax = nx - X[k - 3], ay = ny - X[k - 2], az = nz - X[k - 1]; const st = .45, ex = i > 1 ? X[k - 3] - X[k - 6] : -up.x * seg, ey = i > 1 ? X[k - 2] - X[k - 5] : -up.y * seg, ez = i > 1 ? X[k - 1] - X[k - 4] : -up.z * seg; ax += ex * st; ay += ey * st; az += ez * st; const l = Math.hypot(ax, ay, az) || 1e-6, o = seg / l; X[k] = X[k - 3] + ax * o; X[k + 1] = Math.max(env.g + .03, X[k - 2] + ay * o); X[k + 2] = X[k - 1] + az * o; }
}
// hand one body over to the graphics card. Row 0 is a jellyfish at rest (for the logbook), row 1 the one in the net
export function jellyPut(row, c) { if (row >= ROWS) return false; const j = c.j, o = row * WIDE * 4, k = 1 / c.size; IQ.copy(c.q).invert(); for (let i = 0; i < NC; i++) { a.set(j.X[i * 3] - c.x, j.X[i * 3 + 1] - c.y, j.X[i * 3 + 2] - c.z).applyQuaternion(IQ).multiplyScalar(k); DATA.set([a.x, a.y, a.z, 0], o + i * 4); } a.copy(j.dent).applyQuaternion(IQ).multiplyScalar(k); DATA.set([a.x, a.y, a.z, j.near], o + NC * 4); a.copy(j.sh).applyQuaternion(IQ).multiplyScalar(k); DATA.set([a.x, a.y, a.z, j.sq], o + NC * 4 + 4); TEX.needsUpdate = true; return true; }
export const jellyRest = s => { const o = 0, L = SHAPE[s.id].long; for (let i = 0; i < NC; i++) { const q = i / (NC - 1); DATA.set([Math.sin(q * 3) * L * .05, -q * L, Math.sin(q * 4 + 1) * L * .03, 0], o + i * 4); } DATA.set([0, 0, 0, 0, 0, 0, 0, 1], o + NC * 4); TEX.needsUpdate = true; };
export const jellyBeat = c => c.j ? c.j.b : 0;
