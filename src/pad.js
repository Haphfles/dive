// A phone in the hand as the controller for the dive on this screen. What it says comes in here; the server on this computer carries it over the Wi-Fi.
import { draw } from './qr.js';
const KEY = 'dive-pad', kept = () => { try { return sessionStorage.getItem(KEY); } catch { return null; } }, keep = v => { try { v ? sessionStorage.setItem(KEY, v) : sessionStorage.removeItem(KEY); } catch { } }, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const code = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), v => 'abcdefghjkmnpqrstuvwxyz23456789'[v % 31]).join('');
export class Pad {
  // change(bool) when the phone comes or goes, act(name) for a button that is pressed once
  constructor(el, on) { this.el = el; this.act = on.act; this.change = on.change; this.x = this.y = 0; this.b = 0; this.at = -1e9; this.was = false; this.can = /^(localhost|127\.0\.0\.1)$/.test(location.hostname); this.sent = 0; el.addEventListener('click', e => { if (e.target === el || e.target.closest('button')) this.show(false); }); if (this.can && kept()) { this.code = kept(); this.hear(); } } // a page that is loaded again finds its phone again
  get on() { return performance.now() - this.at < 1600; }
  get open() { return !this.el.hidden; }
  show(v) { this.el.hidden = !v; }
  async ask() { if (this.on) return; this.code ||= code(); keep(this.code); this.show(true); const pic = this.el.querySelector('.qr'), p = this.el.querySelector('p'); p.textContent = 'Getting ready…'; pic.innerHTML = ''; let url = null; try { url = (await (await fetch('/pad-door')).json()).url; } catch { } if (!url) { p.textContent = 'This computer needs to be on a Wi-Fi network, the same one as your phone.'; return; } this.url = `${url}#${this.code}`; pic.innerHTML = draw(this.url); p.textContent = 'Point your phone’s camera at the code. Your phone must be on the same Wi-Fi.'; this.hear(); }
  hear() { if (this.es) return; const es = this.es = new EventSource('/pad-hear?room=' + this.code); es.onopen = () => { this.told = ''; }; es.onmessage = e => { try { this.word(JSON.parse(e.data)); } catch { } }; }
  word(o) { if (o.s <= this.s && this.s - o.s < 500 && o.id === this.id) return; const fresh = o.id !== this.id; this.id = o.id; this.s = o.s; if (o.off) { this.at = -1e9; this.x = this.y = this.b = 0; return; } this.at = performance.now(); this.x = clamp(+o.x || 0, -1, 1); this.y = clamp(+o.y || 0, -1, 1); this.b = o.b | 0; if (fresh) { this.n = o.n; this.told = ''; } else if (o.n !== this.n) { this.n = o.n; if (typeof o.a === 'string') this.act(o.a); } }
  // once a picture. Gives null when no phone is there, else: turn and tip (-1 to 1, smoothed), jet, fast, up, down, back
  read(dt) { const on = this.on; if (on !== this.was) { this.was = on; this.tx = this.ty = 0; if (on) this.show(false); this.change(on); } if (!on) return null; const k = 1 - Math.exp(-14 * dt), b = this.b; this.tx += (this.x - this.tx) * k; this.ty += (this.y - this.ty) * k; return { turn: this.tx, tip: this.ty, jet: b & 1, fast: b & 2, up: b & 4, down: b & 8 }; }
  // what the phone should show: sent only when it has changed
  tell(s) { if (!this.on) return; const t = performance.now(), k = JSON.stringify(s); if (k === this.told || t - this.sent < 120) return; this.told = k; this.sent = t; fetch('/pad-tell?room=' + this.code, { method: 'POST', body: k }).catch(() => { this.told = ''; }); }
}
