// The sea chart: real depths with lines at 2, 5, 10 and 15 m, and the bottom in colour. Used on the boat's screen, in the corner while driving, and as the big map.
import { MAP, base, at } from './bed.js';
const mix = (a, b, t) => a + (b - a) * t, step = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export function makeChart(lite) {
  const S = lite ? 560 : 900, c = document.createElement('canvas'), g = c.getContext('2d'), W = MAP.n * MAP.s, M = 100, rock = new Float32Array(M * M), C = { canvas: c, size: S, span: W, ready: false, px: v => v / W * S, u: x => (x - MAP.x) / W, v: z => (z - MAP.z) / W }; c.width = c.height = S; let row = 0, line = 0; const im = g.createImageData(S, S);
  const tone = d => d < 0 ? [214, 201, 160] : d < .6 ? [178, 190, 150] : d < 2 ? [126, 184, 196] : d < 5 ? [148, 199, 214] : d < 10 ? [180, 215, 227] : d < 15 ? [207, 229, 236] : [226, 238, 242];
  // a little at a time, so nothing stops while it is drawn. Gives true while there is more
  C.step = () => { const end = performance.now() + 5; while (row < M && performance.now() < end) { for (let i = 0; i < M; i++) { const o = at(MAP.x + (i + .5) * W / M, MAP.z + (row + .5) * W / M); rock[row * M + i] = o.rock; } row++; }
    while (row >= M && line < S && performance.now() < end) { const j = line++, z = MAP.z + (j + .5) * W / S, rj = Math.min(M - 1.001, Math.max(0, (j + .5) / S * M - .5)), b = rj | 0, v = rj - b; for (let i = 0; i < S; i++) { const x = MAP.x + (i + .5) * W / S, d = -base(x, z), ri = Math.min(M - 1.001, Math.max(0, (i + .5) / S * M - .5)), a = ri | 0, u = ri - a, k = b * M + a, r = mix(mix(rock[k], rock[k + 1], u), mix(rock[k + M] ?? 0, rock[k + M + 1] ?? 0, u), v), e = W / S * .8, sl = Math.hypot(base(x + e, z) + d, base(x, z + e) + d); let q = tone(d); if (d > 1) { const s = step(.32, .6, r) * .62, f = step(13, 9, d); q = [mix(q[0], mix(148, 104, f), s), mix(q[1], mix(146, 142, f), s), mix(q[2], mix(132, 96, f), s)]; }
        let l = 0; for (const t of [0, 2, 5, 10, 15]) if (Math.abs(d - t) < Math.min(.5, Math.max(.02, sl * .62))) l = t ? .42 : .8; if (l) q = [mix(q[0], 62, l), mix(q[1], 88, l), mix(q[2], 98, l)]; im.data.set([q[0], q[1], q[2], 255], (j * S + i) * 4); } }
    if (line >= S && !C.ready) { g.putImageData(im, 0, 0); C.ready = true; } return !C.ready; };
  // a piece of it round one spot, north up
  C.cut = (o, w, h, x, z, across) => { const s = across / W * S, t = s * h / w; o.fillStyle = '#cfe5ec'; o.fillRect(0, 0, w, h); if (C.ready) o.drawImage(c, C.u(x) * S - s / 2, C.v(z) * S - t / 2, s, t, 0, 0, w, h); };
  C.ship = (o, x, y, a, r, col = '#c02a1c') => { o.save(); o.translate(x, y); o.rotate(-a); o.beginPath(); o.moveTo(0, -r); o.lineTo(r * .62, r * .8); o.lineTo(0, r * .42); o.lineTo(-r * .62, r * .8); o.closePath(); o.fillStyle = col; o.strokeStyle = '#fff'; o.lineWidth = r * .22; o.lineJoin = 'round'; o.stroke(); o.fill(); o.restore(); };
  return C; }
