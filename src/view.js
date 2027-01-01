// The diver's head. The body swims; this is what the eyes do on top of that: rise with each breath, get pushed by each fin stroke and glide after it,
// lean into a turn, look where the turn goes before the body follows, and never hang quite still. In film from Dalkey the picture goes up and down about once
// in three seconds, by several degrees. Here it is under a third of that, because a screen in your hand makes you seasick long before the sea does.
import * as THREE from 'three';
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, E = new THREE.Euler(0, 0, 0, 'YXZ'), q = new THREE.Quaternion();
// one fin stroke, k from 0 to 1: a push in the first part, then the glide. Its average is 1, so he covers the same ground
export const stroke = k => .30 + (k < .4 ? 3.5 * Math.sin(k / .4 * Math.PI) ** 2 : 0);
// how far he leans when he turns or goes sideways, at most (13 degrees). A gentle turn already gives a third of it, a hard one never more
const LEAN = .23;
export function makeView() {
  // each part follows its aim like something heavy in water: late, and a little past it. [how quick, how much it settles without swinging]
  const C = { x: [3, .8], y: [4, .8], z: [4.5, .8], pitch: [5, .75], yaw: [4, .85], roll: [4.3, .72] }, now = {}, v = {}, to = {}; for (const k in C) now[k] = v[k] = to[k] = 0;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, S = { much: calm ? .2 : 1.45, at: new THREE.Vector3(), turn: new THREE.Quaternion(), now, still: 1, go: 0,
    reset() { for (const k in C) now[k] = v[k] = 0; }, hit(p, y, r) { v.pitch += p * S.much; v.yaw += y * S.much; v.roll += r * S.much; },
    // go: how hard he swims. k: where in the stroke. n: which leg. spin, dip: how fast he turns and tips. sx, sz: the swell, across and along. top: afloat
    step(dt, t, { go, fast, k, n, lung, spin, dip, sx, sz, side, top, slope }) {
      S.go += (go - S.go) * (1 - Math.exp(-dt * 2.2)); const g = S.go, idle = 1 - g * .6, push = k < .5 ? Math.sin(k * 6.283) ** 2 : 0, w = Math.sin(k * 6.283), leg = n % 2 ? -1 : 1, b = lung - .5, s = clamp(spin, -1.3, 1.3), d = clamp(dip, -1, 1), m = S.much, a = fast ? 1.25 : 1;
      const r1 = Math.sin(t * .71) * .6 + Math.sin(t * 1.13 + 2) * .4, r2 = Math.sin(t * .53 + 1) * .6 + Math.sin(t * .97 + 4) * .4, r3 = Math.sin(t * .43 + 3) * .6 + Math.sin(t * .83) * .4; // never repeats, so it does not feel like a machine
      to.x = (r3 * .035 * idle + sx * .05) * m; to.y = (b * .05 + w * .026 * g * a + r1 * .016 * idle) * m; to.z = (-push * .055 * g * a) * m;
      to.pitch = (b * .014 + (push - .5) * .026 * g * a + r1 * .008 * idle + sz * .035) * m + d * .09; to.yaw = (r2 * .011 * idle + w * leg * (fast ? .011 : .004) * g) * m + s * .10;
      to.roll = (r3 * .013 * idle + push * leg * (fast ? .020 : .010) * g - sx * .07) * m + LEAN * Math.tanh((spin - side * 1.1) * 2.1) * (calm ? .4 : 1); to.x += side * .05 * (calm ? .4 : 1); if (top) { to.roll += slope.r * .6 * m; to.pitch += slope.p * .5 * m; }
      for (let left = Math.min(dt, .1); left > 1e-6; left -= 1 / 60) { const h = Math.min(left, 1 / 60); for (const c in C) { const [f, z] = C[c]; v[c] += ((to[c] - now[c]) * f * f - v[c] * 2 * z * f) * h; now[c] += v[c] * h; } }
      S.turn.setFromEuler(E.set(now.pitch, now.yaw, now.roll)); return S; },
    // where the eyes are, from where the body is and points
    put(p, body, pos, rot) { S.at.set(now.x, now.y, now.z); pos.copy(S.at.applyQuaternion(body)).add(p); rot.copy(body).multiply(S.turn); } };
  return S; }
