// A tool in the hand, as a real thing in the water. It has weight, and the arm only pulls it towards where it should be, with the strength an arm has.
// Water holds it back, hardest when the hoop meets it flat. Rock and sand stop it, stems and leaves brake it, the bag and what is in it tug at it.
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
// what: { mid (where its weight sits along the pole), m (kg, with the water it drags along), I (how hard it is to turn: across, across, round its own length), skin: points that can touch something [x, y, z] }
export function makeHeld({ mid, m, I, skin }) {
  const S = { x: V(), v: V(), w: V(), q: new THREE.Quaternion(), ready: false, hit: 0, at: V(), nrm: V(0, 1, 0), pole: [] }, com = V(0, 0, mid), gx = V(), gq = new THREE.Quaternion(), ox = V(), oq = new THREE.Quaternion(), gv = V(), gw = V(), F = V(), T = V(), a = V(), b = V(), r = V(), u = V(), n = V(), e = V(), dq = new THREE.Quaternion(), iq = new THREE.Quaternion(), pts = skin.map(() => V()), low = new Float32Array(skin.length);
  const angle = (q, o) => { const s = q.w < 0 ? -1 : 1, l = Math.hypot(q.x, q.y, q.z); return l < 1e-7 ? o.set(0, 0, 0) : o.set(q.x, q.y, q.z).multiplyScalar(s * 2 * Math.atan2(l, Math.abs(q.w)) / l); };
  const ease = t => { iq.copy(S.q).invert(); t.applyQuaternion(iq); t.x /= I[0]; t.y /= I[1]; t.z /= I[2]; return t.applyQuaternion(S.q); }; // what a turning push does to it
  const speed = (p, o) => o.copy(p).sub(S.x).cross(S.w).negate().add(S.v); // how fast this spot of it moves
  const push = (f, p) => { F.add(f); T.add(u.copy(p).sub(S.x).cross(f)); };
  const knock = (j, p) => { S.v.addScaledVector(j, 1 / m); S.w.add(ease(u.copy(p).sub(S.x).cross(j))); };
  S.point = (l, o) => o.copy(l).sub(com).applyQuaternion(S.q).add(S.x);
  // goal: where the arm wants it (matrix parts). arm: { k quickness, f most force, t most turning force, lead how well it foresees its own movement }
  // sea: { flow (how the water moves), drag: [{ p, n, flat, edge }], ground(x, z), slope, stones [[x, y, z, r]], soft (how thick the plants are here), load force, loadAt, twist }
  S.step = (dt, pos, quat, arm, sea) => {
    gx.copy(com).applyQuaternion(quat).add(pos); gq.copy(quat); if (!S.ready || gx.distanceTo(S.x) > 1.6 || !Number.isFinite(S.x.x + S.q.x + S.w.x + S.v.x)) { S.x.copy(gx); S.q.copy(gq); S.v.set(0, 0, 0); S.w.set(0, 0, 0); ox.copy(gx); oq.copy(gq); S.ready = true; } if (dt < 1e-5) return;
    gv.copy(gx).sub(ox).divideScalar(dt).clampLength(0, 14); angle(dq.copy(gq).multiply(iq.copy(oq).invert()), gw).divideScalar(dt).clampLength(0, 30); ox.copy(gx); oq.copy(gq);
    const N = Math.min(8, Math.max(1, Math.ceil(dt * 125))), h = Math.min(dt, .064) / N; S.hit = 0; let near = false; skin.forEach((s, i) => { S.point(a.set(...s), pts[i]); low[i] = sea.ground(pts[i].x, pts[i].z); if (pts[i].y < low[i] + .35) near = true; });
    for (let s = 1; s <= N; s++) { F.set(0, 0, 0); T.set(0, 0, 0); const left = (N - s) * dt / N;
      // the arm
      a.copy(gx).addScaledVector(gv, -left).sub(S.x).multiplyScalar(arm.k * arm.k).addScaledVector(b.copy(gv).multiplyScalar(arm.lead).sub(S.v), 1.7 * arm.k).multiplyScalar(m).clampLength(0, arm.f); F.add(a);
      angle(dq.copy(gq).multiply(iq.copy(S.q).invert()), a).addScaledVector(gw, -left).multiplyScalar(arm.k * arm.k * 1.2).addScaledVector(b.copy(gw).multiplyScalar(arm.lead).sub(S.w), 1.8 * arm.k); iq.copy(S.q).invert(); a.applyQuaternion(iq); a.set(a.x * I[0], a.y * I[1], a.z * I[2]).clampLength(0, arm.t).applyQuaternion(S.q); T.add(a);
      F.y -= sea.weight; 
      // the water, and the plants in it
      for (const d of sea.drag) { S.point(d.p, r); speed(r, a).sub(sea.flow); const side = d.n ? n.copy(d.n).applyQuaternion(S.q) : n.set(0, 0, 1).applyQuaternion(S.q), va = a.dot(side), k1 = d.flat * Math.abs(va) + sea.soft * d.leaf, across = b.copy(a).addScaledVector(side, -va), k2 = d.edge * across.length() + sea.soft * d.leaf, me = m * .45; e.copy(side).multiplyScalar(-va * k1 / (1 + k1 * h / me)).addScaledVector(across, -k2 / (1 + k2 * h / me)); push(e, r); }
      if (sea.load) { push(sea.load, sea.loadAt); T.add(sea.twist); }
      S.v.addScaledVector(F, h / m); S.w.addScaledVector(ease(T), h); S.w.multiplyScalar(Math.exp(-h * 1.2)).clampLength(0, 30); S.v.clampLength(0, 16);
      // hard things: it stops, slides, and turns round the spot that touched
      if (near || sea.stones.length) for (let pass = 0; pass < 2; pass++) for (let i = 0; i < skin.length; i++) { S.point(a.set(...skin[i]), r); let deep = 0; const g = low[i] + .012 - r.y; if (g > 0) { deep = g * sea.slope.y; n.copy(sea.slope); } for (const o of sea.stones) { e.set(r.x - o[0], (r.y - o[1]) * 1.3, r.z - o[2]); const l = e.length(), g2 = o[3] + .012 - l; if (g2 > deep && l > .01) { deep = g2; n.set(e.x, e.y * 1.3, e.z).normalize(); } } if (deep <= 0) continue;
        speed(r, a); const vn = a.dot(n), want = Math.min(1.6, deep * 14); if (vn < want) { b.copy(r).sub(S.x).cross(n); const k = 1 / m + b.dot(ease(e.copy(b))), j = (want - vn * (vn < -.5 ? 1.15 : 1)) / k; if (-vn > S.hit) { S.hit = -vn; S.at.copy(r); S.nrm.copy(n); } knock(e.copy(n).multiplyScalar(j), r); /* rubbing */ speed(r, a); a.addScaledVector(n, -a.dot(n)); const sl = a.length(); if (sl > 1e-3) knock(e.copy(a).multiplyScalar(-Math.min(j * .35, sl * m * .25) / sl), r); } }
      S.x.addScaledVector(S.v, h); const wl = S.w.length(); if (wl > 1e-6) S.q.premultiply(dq.setFromAxisAngle(a.copy(S.w).divideScalar(wl), wl * h)).normalize(); } };
  S.put = g => { g.position.copy(com).negate().applyQuaternion(S.q).add(S.x); g.quaternion.copy(S.q); };
  return S; }
