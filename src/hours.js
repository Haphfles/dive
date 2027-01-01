// The time of day. Everything that is lit reads the numbers below, so sky, sea, land, boat, water, beams and the net of light always change together.
// Each hour says where the sun (or the moon) stands and how much light of each colour there is. 1 is the morning, which everything was painted for.
// When you change the hour the sun really travels: three seconds in which beams swing round and colours turn. Into and out of the night it goes dark half way, and the moon takes over.
import * as THREE from 'three';
const V = (x, y, z) => new THREE.Vector3(x, y, z), N = (x, y, z) => V(x, y, z).normalize(), ease = t => t * t * (3 - 2 * t);
export const HOURS = [
  // la, ls: sun and open sky on land. lw, lg: sun and soft light under water. gl, gs: colour of the water, and towards the sun. ray: beams. disc: the sun itself. sk: how bright the painted sky is shown. to: how strong the torch looks to your eyes
  { id: 'morning', name: 'Morning', sun: N(.62, .55, .56), la: [1, 1, 1], ls: [1, 1, 1], lw: [1, 1, 1], lg: [1, 1, 1], gl: [1, 1, 1], gs: [1, 1, 1], ray: [1, 1, 1], disc: [1, 1, 1], sk: [1, 1, 1], to: 1, night: 0 },
  { id: 'midday', name: 'Midday', sun: N(.14, .88, .46), la: [1.10, 1.16, 1.24], ls: [1.08, 1.10, 1.12], lw: [1.22, 1.30, 1.34], lg: [1.25, 1.30, 1.30], gl: [1.45, 1.34, 1.30], gs: [1.25, 1.30, 1.40], ray: [1.25, 1.35, 1.45], disc: [1.1, 1.15, 1.2], sk: [.92, .95, 1], to: .9, night: 0 },
  { id: 'sunset', name: 'Sunset', sun: N(-.955, .088, -.27), la: [1.42, .68, .27], ls: [.62, .47, .52], lw: [1.20, .60, .25], lg: [.50, .36, .40], gl: [3.2, .34, .36], gs: [4.6, .84, .22], ray: [3.9, .84, .28], disc: [1.6, .82, .32], sk: [1.95, 1.34, 1.16], to: 2.4, night: .25 },
  { id: 'night', name: 'Night', sun: N(.66, .52, .50), la: [.055, .080, .125], ls: [.030, .040, .060], lw: [.070, .120, .170], lg: [.045, .068, .094], gl: [.06, .072, .120], gs: [.12, .12, .21], ray: [.16, .20, .33], disc: [.10, .115, .15], sk: [.016, .021, .034], to: 7.5, night: 1 }];
const KEYS = { la: 'uLa', ls: 'uLs', lw: 'uLw', lg: 'uLg', gl: 'uGl', gs: 'uGs', ray: 'uRay', disc: 'uDisc', sk: 'uSk' };
export function makeHours(U, SUN, { light, sky, swap }, first) {
  const H = { now: first, next: null, t: 1 }, from = {}, a = V(), c = V(), dir = V(); let cut = false, was = HOURS[0], painted = false;
  const bend = () => { const s = 1 / 1.333, y = Math.sqrt(1 - s * s * (1 - SUN.y * SUN.y)); U.uWS.value.set(SUN.x * s, y, SUN.z * s); light.sun(SUN); };
  const set = (h0, h1, k, dim) => { for (const n in KEYS) { const o = U[KEYS[n]].value; a.fromArray(h0[n]); c.fromArray(h1[n]); o.copy(a).lerp(c, k); if (dim < 1 && n !== 'sk' && n !== 'ls' && n !== 'lg' && n !== 'gl') o.multiplyScalar(dim); } U.uTo.value = h0.to + (h1.to - h0.to) * k; U.uNight.value = h0.night + (h1.night - h0.night) * k; };
  const turn = (p, q, k) => { const w = Math.acos(Math.min(1, Math.max(-1, p.dot(q)))); if (w < .001) return dir.copy(q); return dir.copy(p).multiplyScalar(Math.sin((1 - k) * w) / Math.sin(w)).addScaledVector(q, Math.sin(k * w) / Math.sin(w)).normalize(); };
  H.go = (id, at1) => { const h = HOURS.find(x => x.id === id); if (!h || h === H.now && !H.next || h === H.next) return false; if (H.next) { if (!at1) { H.wait = id; return true; } H.end(); } if (h === H.now) return false; was = H.now; H.next = h; H.t = 0; painted = false; cut = was.night > .5 || h.night > .5; sky.start(h); if (at1) { while (!sky.work()) ; sky.show(1); painted = true; H.end(); } return true; };
  H.end = () => { if (!painted) while (!sky.work()) ; sky.show(1); SUN.copy(H.next.sun); set(H.next, H.next, 1, 1); H.now = H.next; H.next = null; bend(); sky.done(); swap(); if (H.wait) { const w = H.wait; H.wait = null; H.go(w); } };
  H.step = dt => { if (!H.next) return; if (!painted) { painted = sky.work(); return; } /* the new sky is painted a strip at a time, then the light starts to move */ const b = H.t; H.t += dt / 3.2; if (H.t >= 1) return H.end(); const k = ease(H.t), dim = cut ? Math.abs(k * 2 - 1) ** 1.3 : 1; sky.show(k); set(was, H.next, k, dim); SUN.copy(cut ? k < .5 ? was.sun : H.next.sun : turn(was.sun, H.next.sun, k)); if (!cut && SUN.y < .1) { SUN.y = .1; SUN.normalize(); } bend(); if (b < .5 && H.t >= .5) swap(); };
  // the logbook photographs everything by morning light, whatever the hour
  H.day = () => { const K = Object.values(KEYS).map(k => [U[k].value, U[k].value.clone()]), s = SUN.clone(), w = U.uWS.value.clone(), n = U.uNight.value; for (const [v] of K) v.set(1, 1, 1); SUN.copy(HOURS[0].sun); U.uWS.value.set(.465, .779, .42); U.uNight.value = 0; return () => { for (const [v, o] of K) v.copy(o); SUN.copy(s); U.uWS.value.copy(w); U.uNight.value = n; }; };
  set(first, first, 1, 1); bend(); return H;
}
