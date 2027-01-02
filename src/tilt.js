// The phone as a window into the sea: point it anywhere, all the way round, up or down, and that is where you look. Nothing is steered by it, it is only the view.
// How high it is held at the start counts as looking straight ahead, so nobody has to hold a phone up in front of the face. A thumb can turn the view as well, for when you cannot turn round.
import * as THREE from 'three';
const RAD = Math.PI / 180, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), E = globalThis.DeviceOrientationEvent, X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1), a = new THREE.Vector3(), b = new THREE.Vector3(), q = new THREE.Quaternion(), e1 = new THREE.Euler(0, 0, 0, 'YXZ'), FLAT = new THREE.Quaternion().setFromAxisAngle(X, -Math.PI / 2);
// which way something faces on the compass. Near straight up or down the top of the screen tells it
export const facing = Q => { a.set(0, 0, -1).applyQuaternion(Q); if (Math.abs(a.y) > .75) { b.set(0, 1, 0).applyQuaternion(Q).multiplyScalar(-Math.sign(a.y)); const k = Math.min(1, (Math.abs(a.y) - .75) / .2); a.lerp(b, k); } return Math.atan2(-a.x, -a.z); };
export function makeTilt() {
  const now = new THREE.Quaternion(), raw = new THREE.Quaternion(), rest = new THREE.Quaternion(); let angle = 0, fresh = true;
  const T = { on: false, seen: 0, turn: 0, tip: 0,
    // phones share their movement only with secure pages (https), so elsewhere it is not offered
    get able() { return !!E && isSecureContext; }, get asks() { return !!E && typeof E.requestPermission === 'function'; },
    get want() { try { return localStorage.getItem('dive-window') !== '0'; } catch { return true; } }, set want(v) { try { localStorage.setItem('dive-window', v ? '1' : '0'); } catch { } },
    // call it from a tap: an iPhone asks the player, and only then. Gives 'on', 'no' (refused) or 'none' (this phone says nothing)
    async start() { if (!T.able) return 'none'; try { if (T.asks && await E.requestPermission() !== 'granted') return 'no'; } catch { return 'tap'; /* it was not asked from a real tap: try again at the next one */ } T.seen = 0; fresh = true; removeEventListener('deviceorientation', feel); addEventListener('deviceorientation', feel); for (let i = 0; i < 15 && !T.seen; i++) await new Promise(r => setTimeout(r, 100)); if (!T.seen) { T.stop(); return 'none'; } T.on = true; return 'on'; },
    stop() { removeEventListener('deviceorientation', feel); T.on = false; },
    get live() { return T.on && performance.now() - T.seen < 1500; },
    // let what is straight ahead on the phone be this direction in the sea
    face(yaw) { T.turn = 0; T.turn = yaw - facing(T.get(q)); },
    step(dt) { const far = now.angleTo(raw); now.slerp(raw, 1 - Math.exp(-dt * (22 + far * 90))); /* a hand trembles: small moves are smoothed a little, big ones not at all */ },
    get(o) { T.tip = clamp(T.tip, -1.2, 1.2); return o.setFromAxisAngle(Y, T.turn).multiply(now).multiply(rest).multiply(q2.setFromAxisAngle(X, T.tip)); } };
  const q2 = new THREE.Quaternion(), q3 = new THREE.Quaternion();
  function level() { e1.setFromQuaternion(raw); const way = facing(raw); if (Math.abs(e1.z) > .45 && Math.abs(e1.x) < 1.1) rest.copy(raw).invert().multiply(q3.setFromAxisAngle(Y, way)); /* held on its side, as in bed */ else { a.set(0, 0, -1).applyQuaternion(raw); rest.setFromAxisAngle(X, -Math.asin(clamp(a.y, -1, 1))); } T.tip = 0; }
  function feel(e) { if (e.alpha == null || e.beta == null || e.gamma == null) return; T.seen = performance.now(); const s = (screen.orientation?.angle ?? globalThis.orientation ?? 0) * RAD;
    raw.setFromEuler(e1.set(e.beta * RAD, e.alpha * RAD, -e.gamma * RAD)).multiply(FLAT).multiply(q3.setFromAxisAngle(Z, -s));
    if (fresh) { fresh = false; angle = s; now.copy(raw); level(); } else if (s !== angle) { /* the picture turned with the phone: look on in the same direction */ angle = s; const way = facing(T.get(q)); now.copy(raw); level(); T.face(way); } }
  return T; }
