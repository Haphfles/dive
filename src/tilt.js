// Steering by the way the phone is held. Turned like a steering wheel it turns the diver; laid flatter he points down, stood up he points up.
// How it is held when the dive starts counts as straight ahead, so sitting, standing and lying in bed all work.
const RAD = Math.PI / 180, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), wrap = v => Math.atan2(Math.sin(v), Math.cos(v)), E = globalThis.DeviceOrientationEvent;
const soft = v => { const a = Math.abs(v); return a < .09 ? 0 : Math.sign(v) * Math.min(1, (a - .09) / .91); }; // a hand is never quite still
export function makeTilt() {
  const T = { on: false, x: 0, y: 0, seen: 0, rest: null, keep: null,
    // phones share their movement only with secure pages (https), so elsewhere it is not offered
    get able() { return !!E && isSecureContext; },
    get want() { try { return localStorage.getItem('dive-tilt') !== '0'; } catch { return true; } }, set want(v) { try { localStorage.setItem('dive-tilt', v ? '1' : '0'); } catch { } },
    level() { T.rest = null; T.x = T.y = 0; },
    // call it from a tap: an iPhone asks the player, and only then. Gives 'on', 'no' (refused) or 'none' (this phone says nothing)
    async start() { if (!T.able) return 'none'; try { if (typeof E.requestPermission === 'function' && await E.requestPermission() !== 'granted') return 'no'; } catch { return 'no'; } T.seen = 0; T.level(); removeEventListener('deviceorientation', feel); addEventListener('deviceorientation', feel); for (let i = 0; i < 15 && !T.seen; i++) await new Promise(r => setTimeout(r, 100)); if (!T.seen) { T.stop(); return 'none'; } T.on = true; return 'on'; },
    stop() { removeEventListener('deviceorientation', feel); T.on = false; T.level(); },
    get live() { return T.on && performance.now() - T.seen < 1500; } };
  function feel(e) {
    if (e.beta == null || e.gamma == null) return; T.seen = performance.now(); const b = e.beta * RAD, g = e.gamma * RAD, a = (screen.orientation?.angle ?? globalThis.orientation ?? 0) * RAD, c = Math.cos(a), n = Math.sin(a);
    const ux = -Math.cos(b) * Math.sin(g), uy = Math.sin(b), uz = Math.cos(b) * Math.cos(g), sx = ux * c - uy * n, sy = ux * n + uy * c; // which way is up, seen from the screen as it is turned now
    const roll = Math.asin(clamp(-sx, -1, 1)), lie = Math.atan2(sy, uz); if (!T.rest || T.rest.a !== a) T.rest = { roll: clamp(roll, -.35, .35), lie, a };
    T.x = soft(wrap(roll - T.rest.roll) / .5); T.y = soft(wrap(lie - T.rest.lie) / .46); } // right edge down: x up to 1. Stood up: y up to 1, laid flat: -1
  return T; }
