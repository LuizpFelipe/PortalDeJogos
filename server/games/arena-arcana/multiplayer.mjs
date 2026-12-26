// Multiplayer do Arena Arcana (gerado por tools/build.mjs; não edite: mude em src/net/ e gere de novo).
// Usa o pixelfx (https://github.com/patch-gg/pixelfx), licença MIT.
var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// src/net/rooms.js
import { randomUUID, randomInt } from "node:crypto";

// src/config.js
var SCREEN_WIDTH = 640;
var SCREEN_HEIGHT = 360;
var WORLD_CENTER_X = 320;
var WORLD_CENTER_Y = 320;
var PLAZA_RADIUS = 46;
var FIGHTER_RADIUS = 6;
var FIGHTER_COUNT = 8;
var PROJECTILE_SCREEN_HEIGHT = 20;
var COUNTDOWN_SECONDS = 3;
var PICKUP_LIMIT = 8;
var PICKUP_RESPAWN_SECONDS = 7;
var BOT_NAMES = ["Brasa", "Tita", "Vento", "Nix", "Sombra", "Raio", "Musgo", "Ferro", "Lume", "Gaia", "Corvo", "Aurora"];

// vendor/pixelfx/src/core/math.js
var TAU = Math.PI * 2;
var clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
var lerp = (a, b, t) => a + (b - a) * t;
var fract = (x) => x - Math.floor(x);
var wrap = (x, m) => (x % m + m) % m;
var seg = (t, t0, t1) => clamp((t - t0) / (t1 - t0));
var smooth = (e0, e1, x) => {
  const t = seg(x, e0, e1);
  return t * t * (3 - 2 * t);
};
var ease = {
  linear: (t) => t,
  inQuad: (t) => t * t,
  outQuad: (t) => 1 - (1 - t) * (1 - t),
  inOutQuad: (t) => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
  inCubic: (t) => t * t * t,
  outCubic: (t) => 1 - Math.pow(1 - t, 3),
  inOutCubic: (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
  inQuart: (t) => t * t * t * t,
  outQuart: (t) => 1 - Math.pow(1 - t, 4),
  inExpo: (t) => t <= 0 ? 0 : Math.pow(2, 10 * t - 10),
  outExpo: (t) => t >= 1 ? 1 : 1 - Math.pow(2, -10 * t),
  inSine: (t) => 1 - Math.cos(t * Math.PI / 2),
  outSine: (t) => Math.sin(t * Math.PI / 2),
  inOutSine: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
  inBack: (t, s = 1.70158) => t <= 0 ? 0 : t >= 1 ? 1 : (s + 1) * t * t * t - s * t * t,
  outBack: (t, s = 1.70158) => t <= 0 ? 0 : t >= 1 ? 1 : 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2),
  outElastic: (t) => t <= 0 ? 0 : t >= 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (2 * Math.PI / 3)) + 1,
  outBounce: (t) => {
    const n = 7.5625, d = 2.75;
    if (t < 1 / d) return n * t * t;
    if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75;
    if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375;
    return n * (t -= 2.625 / d) * t + 0.984375;
  }
};
function hash(...ns) {
  let h = 2654435769;
  for (const n of ns) {
    h = Math.imul(h ^ (n | 0), 2246822507);
    h ^= h >>> 13;
    h = Math.imul(h, 3266489909);
    h ^= h >>> 16;
  }
  return h >>> 0;
}
var rand = (...ns) => hash(...ns) / 4294967296;
var Rng = class {
  constructor(seed2 = 1) {
    this.s = seed2 >>> 0 || 1;
  }
  next() {
    let t = this.s = this.s + 1831565813 >>> 0;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  }
  range(a, b) {
    return a + (b - a) * this.next();
  }
  int(a, b) {
    return Math.floor(this.range(a, b + 1));
  }
  chance(p) {
    return this.next() < p;
  }
  sign() {
    return this.next() < 0.5 ? -1 : 1;
  }
  pick(list) {
    return list[Math.floor(this.next() * list.length)];
  }
  /** Roughly normal, mean 0, sd 1. */
  gauss() {
    return (this.next() + this.next() + this.next() + this.next() - 2) * 1.732;
  }
};
var rng = (...ns) => new Rng(hash(...ns));
function noise(x, seed2 = 0) {
  const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
  return lerp(rand(i, seed2), rand(i + 1, seed2), u) * 2 - 1;
}
function noise2(x, y, seed2 = 0) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const a = rand(ix, iy, seed2), b = rand(ix + 1, iy, seed2), c = rand(ix, iy + 1, seed2), d = rand(ix + 1, iy + 1, seed2);
  return lerp(lerp(a, b, ux), lerp(c, d, ux), uy) * 2 - 1;
}
function tileNoise(x, y, px = 0, py = 0, seed2 = 0) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const x0 = px ? wrap(ix, px) : ix, x1 = px ? wrap(ix + 1, px) : ix + 1;
  const y0 = py ? wrap(iy, py) : iy, y1 = py ? wrap(iy + 1, py) : iy + 1;
  const a = rand(x0, y0, seed2), b = rand(x1, y0, seed2), c = rand(x0, y1, seed2), d = rand(x1, y1, seed2);
  return lerp(lerp(a, b, ux), lerp(c, d, ux), uy) * 2 - 1;
}

// vendor/pixelfx/src/core/color.js
var rgb = (r, g, b) => 255 << 24 | (b & 255) << 16 | (g & 255) << 8 | r & 255;
var red = (c) => c & 255;
var green = (c) => c >>> 8 & 255;
var blue = (c) => c >>> 16 & 255;
function hex(h) {
  if (typeof h === "number") return h;
  let s = h.replace("#", "");
  if (s.length === 3) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
  const v = parseInt(s.slice(0, 6), 16);
  return rgb(v >> 16 & 255, v >> 8 & 255, v & 255);
}
var toHex = (c) => "#" + [red(c), green(c), blue(c)].map((v) => v.toString(16).padStart(2, "0")).join("");
function mix(a, b, t) {
  t = clamp(t);
  return rgb(red(a) + (red(b) - red(a)) * t, green(a) + (green(b) - green(a)) * t, blue(a) + (blue(b) - blue(a)) * t);
}
var scale = (c, k) => rgb(Math.min(255, red(c) * k), Math.min(255, green(c) * k), Math.min(255, blue(c) * k));
var luma = (c) => (0.299 * red(c) + 0.587 * green(c) + 0.114 * blue(c)) / 255;
var ramp = (list) => list.map(hex);
function fit(r, n) {
  r = r.map(hex);
  if (r.length === n) return r;
  return Array.from({ length: n }, (_, i) => r[Math.round(i * (r.length - 1) / Math.max(1, n - 1))]);
}
var PAL = {
  fire: ["#1f0b10", "#4a1118", "#8c1d1c", "#cc3a1a", "#f2701f", "#ffae35", "#ffe27a", "#fff8d6"],
  ember: ["#1a0a0e", "#3d1012", "#701a14", "#a8301a", "#e0561e", "#ff8a2a", "#ffc46a"],
  lava: ["#14060a", "#380a10", "#6e1210", "#ac2410", "#e8501a", "#ff8c2a", "#ffd25a"],
  smoke: ["#0e0c12", "#1d1a22", "#2e2a35", "#433e4b", "#5c5664", "#7b7484", "#a39cab"],
  dust: ["#1c1610", "#33281c", "#4f3f2c", "#6e5a40", "#927a58", "#b89f78", "#dcc8a2"],
  ice: ["#0c1430", "#162c5c", "#1f4f94", "#2f7fcc", "#58b4ec", "#9bdcff", "#d8f4ff", "#ffffff"],
  water: ["#081830", "#0e2e5a", "#14508c", "#1c76bc", "#36a2e0", "#78ccf4", "#c4ecff", "#ffffff"],
  electric: ["#0a0f2e", "#172a78", "#2550d0", "#3f8cff", "#7cc8ff", "#c8f0ff", "#ffffff"],
  volt: ["#24160a", "#5e3a0c", "#a8680f", "#e8a218", "#ffd23c", "#fff08a", "#ffffff"],
  poison: ["#0d1a0c", "#173a14", "#265e18", "#3f8a1e", "#6cb82a", "#a8e04a", "#e0ff8a"],
  holy: ["#2a1c08", "#5a3e10", "#9a6c18", "#d8a428", "#ffd84a", "#fff09a", "#fffbe6", "#ffffff"],
  heal: ["#08201a", "#0f3f2c", "#17663e", "#24924e", "#3ec466", "#7ee88a", "#c8ffc4", "#ffffff"],
  arcane: ["#140a26", "#2b1252", "#481c88", "#6b2cc0", "#9a48ec", "#c684ff", "#ecc8ff", "#ffffff"],
  shadow: ["#050308", "#0f0a18", "#1c1230", "#2c1a4a", "#432468", "#5e3290", "#8048b8", "#a970e0"],
  blood: ["#14040a", "#3a0a14", "#6a101c", "#a01824", "#d42a30", "#ff5a50", "#ff9a8a"],
  earth: ["#140e0a", "#2a1e14", "#47321e", "#69492a", "#8e6638", "#b88a52", "#dcb47c"],
  stone: ["#0e0e12", "#1c1c24", "#2c2c38", "#42424f", "#5c5c6b", "#7d7d8c", "#a4a4b2", "#d0d0da"],
  gold: ["#1e1206", "#4a2c08", "#86520c", "#c48412", "#f0b424", "#ffe066", "#fff6c4", "#ffffff"],
  leaf: ["#0c1a0e", "#163418", "#225224", "#357530", "#4f9a3a", "#7cc048", "#b4e070", "#e4ffb0"],
  wood: ["#160c06", "#2e1a0c", "#4a2c14", "#6a421e", "#8e5c2c", "#b47c40", "#d8a464"],
  metal: ["#0c0e14", "#1c2230", "#2e3648", "#4a5468", "#6e7a90", "#9aa6ba", "#d0d8e6", "#ffffff"],
  bone: ["#1a1814", "#3a352c", "#5e5648", "#8a806c", "#b8ad96", "#e4dcc8", "#fffaf0"],
  neon: ["#1a0516", "#3d0a33", "#701560", "#b0228f", "#f53cd1", "#ff86e6", "#ffd2f6", "#ffffff"],
  cyber: ["#041418", "#08303a", "#0c5260", "#108088", "#18b4b0", "#4ce8d8", "#b4fff0", "#ffffff"],
  matrix: ["#020a04", "#05200c", "#0a3c16", "#106624", "#1a9a34", "#3cd650", "#a4ffa8", "#e8ffe8"],
  candy: ["#ff4a5a", "#ff9a2a", "#ffe03c", "#5ad84a", "#3cc8ff", "#7a6cff", "#f53cd1"],
  night: ["#07060d", "#0c0a18", "#131026", "#1b1734", "#241f44", "#2f2956"]
};
var RAMP = Object.fromEntries(Object.entries(PAL).map(([k, v]) => [k, ramp(v)]));
var WHITE = hex("#ffffff");
var BLACK = hex("#000000");
var INK = hex("#0b0a10");
var PATCH = hex("#f53cd1");

// vendor/pixelfx/src/core/particles.js
function fly(x, y, vx, vy, t, g = 0, drag = 0) {
  if (drag <= 0) return [x + vx * t, y + vy * t + 0.5 * g * t * t];
  const f = (1 - Math.exp(-drag * t)) / drag, vt = g / drag;
  return [x + vx * f, y + vt * t + (vy - vt) * f];
}
function cycle(t, period, count, seed2, life, fn) {
  for (let i = 0; i < count; i++) {
    const g = rng(seed2, i, 911);
    const born = g.next() * period;
    const L5 = typeof life === "function" ? life(g) : life;
    let age = ((t - born) % period + period) % period;
    for (; age < L5; age += period) fn(age, L5, rng(seed2, i), i);
  }
}

// vendor/pixelfx/src/core/shapes.js
function bolt(r, x0, y0, x1, y1, { jag = 0.22, depth = 5 } = {}) {
  let pts = [[x0, y0], [x1, y1]];
  for (let d = 0; d < depth; d++) {
    const next = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i], dx = bx - ax, dy = by - ay, L5 = Math.hypot(dx, dy);
      const off = (r.next() * 2 - 1) * jag * L5;
      next.push([(ax + bx) / 2 + -dy / (L5 || 1) * off, (ay + by) / 2 + dx / (L5 || 1) * off], pts[i]);
    }
    pts = next;
  }
  return pts;
}

// vendor/pixelfx/src/core/sim.js
var GRAVITY = 950;
var CROSS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
var DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
var HOT = ["#fff3a6", "#ffe26b", "#ff8a2a", "#f2561d"].map(hex);
var FIRE_RAMP = ["#ffffff", "#fff3a6", "#ffe26b", "#ffc23d", "#ff8a2a", "#f2561d", "#c9281f", "#8a1f17", "#4a1712"].map(hex);
var SMOKE_RAMP = ["#7b6f72", "#5d5660", "#433d48", "#2b2630", "#1a171e"].map(hex);
var rampAt = (r, t) => r[Math.min(r.length - 1, Math.max(0, Math.floor(t * r.length)))];
var P = { SPARK: 0, MOTE: 1, STREAK: 2, FLAKE: 3, VAPOUR: 4, DUST: 5, STAR: 6, EMBER: 7, SMOKE: 8, FIRE: 9, BRAND: 10, GRIT: 11 };
var PF = { SMOKES: 1, BIG: 2, BACK: 4 };
var SOFT = /* @__PURE__ */ new Set([P.VAPOUR, P.DUST, P.SMOKE]);
var Particles = class {
  constructor(opts = {}) {
    this.R = opts.rng ?? new Rng(opts.seed ?? 1);
    this.list = [];
    this.t = 0;
    this.ground = opts.ground ?? (() => Infinity);
    this.sparks = (opts.sparks ?? HOT).map(hex);
    this.haze = opts.haze === void 0 ? null : hex(opts.haze);
    this.onLand = opts.onLand ?? null;
  }
  /** delay: seconds before it appears; flag: PF bits. col 0 lets FIRE and SMOKE use their own ramps. */
  spawn(k, x, y, vx, vy, life, col = WHITE, size = 1, delay = 0, flag = 0) {
    this.list.push({ k, x, y, vx, vy, life, max: life, col: col ? hex(col) : 0, size, seed: this.R.next() * 100, delay, flag });
  }
  get count() {
    return this.list.length;
  }
  update(dt) {
    this.t += dt;
    const R = this.R, t = this.t;
    for (let i = this.list.length - 1; i >= 0; i--) {
      const p = this.list[i];
      if (p.delay > 0) {
        p.delay -= dt;
        continue;
      }
      if ((p.life -= dt) <= 0) {
        if (p.k === P.FIRE && p.flag & PF.SMOKES) {
          const big = p.flag & PF.BIG;
          this.spawn(P.SMOKE, p.x, p.y, p.vx * 0.6, p.vy * 0.6 - 6, big ? R.range(1.3, 2.3) : R.range(0.8, 1.4), 0, p.size * (big ? 0.85 : 0.7), 0, big ? PF.BIG : 0);
        }
        this.list.splice(i, 1);
        continue;
      }
      switch (p.k) {
        case P.FIRE:
          p.vy -= 95 * dt;
          p.vx += Math.sin(t * 17 + p.seed) * 30 * dt;
          p.vx -= p.vx * 5 * dt;
          p.vy -= p.vy * 3.2 * dt;
          break;
        case P.GRIT: {
          p.vy += GRAVITY * dt;
          p.vx -= p.vx * 0.8 * dt;
          const g = this.ground(p.x), ny = p.y + p.vy * dt;
          p.x += p.vx * dt;
          if (p.vy > 0 && p.y <= g && ny >= g) {
            p.y = g - 0.25;
            if (p.vy > 130 && R.chance(0.4)) p.vy = -p.vy * 0.25, p.vx = p.vx * 0.5 + R.range(-10, 10);
            else p.vx = p.vy = 0, p.life = Math.min(p.life, 0.5);
          } else p.y = ny;
          continue;
        }
        case P.BRAND: {
          p.vy += GRAVITY * 0.8 * dt;
          p.vx -= p.vx * 0.9 * dt;
          if (R.chance(0.9 * Math.min(1, dt * 60))) this.spawn(P.FIRE, p.x, p.y, p.vx * 0.1 + R.range(-7, 7), p.vy * 0.1 - 10, R.range(0.16, 0.32), 0, R.range(0.9, 1.7) * (0.5 + p.life / p.max * 0.6), 0, R.chance(0.4) ? PF.SMOKES : 0);
          const g = this.ground(p.x), ny = p.y + p.vy * dt;
          p.x += p.vx * dt;
          if (p.vy > 0 && p.y <= g && ny >= g) {
            this.onLand?.(p.x, g);
            this.list.splice(i, 1);
          } else p.y = ny;
          continue;
        }
        case P.SPARK: {
          p.vy += GRAVITY * 0.45 * dt;
          p.vx -= p.vx * 2.2 * dt;
          p.vy -= p.vy * 2.2 * dt;
          const g = this.ground(p.x), ny = p.y + p.vy * dt;
          p.x += p.vx * dt;
          if (p.vy > 0 && p.y <= g && ny >= g) p.vy = -p.vy * 0.45, p.vx *= 0.7, p.y = g - 0.25;
          else p.y = ny;
          continue;
        }
        case P.STREAK:
          p.vx += p.vx * 3 * dt, p.vy += p.vy * 3 * dt;
          break;
        case P.FLAKE:
          p.vx -= p.vx * 2.2 * dt;
          p.vy -= p.vy * 2.2 * dt - 35 * dt;
          p.x += Math.sin(this.t * 2.5 + p.seed) * 7 * dt;
          break;
        case P.EMBER:
          p.vy += (-30 + Math.sin(t * 3 + p.seed) * 20) * dt;
          p.vx += Math.cos(t * 2.3 + p.seed) * 45 * dt;
          p.vx -= p.vx * 1.6 * dt;
          p.vy -= p.vy * 1.6 * dt;
          break;
        case P.SMOKE: {
          const big = p.flag & PF.BIG;
          p.vy -= (big ? 23 : 16) * dt;
          p.vx += Math.sin(t * 1.3 + p.seed) * 8 * dt;
          p.vx -= p.vx * 1.6 * dt;
          p.vy -= p.vy * 1.2 * dt;
          break;
        }
        case P.MOTE:
          p.vx -= p.vx * 0.6 * dt;
          p.vy -= p.vy * 0.6 * dt;
          break;
        default: {
          const drag = SOFT.has(p.k) ? 4 : 1.6;
          p.vx -= p.vx * drag * dt;
          p.vy -= p.vy * drag * dt + 5 * dt;
        }
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
  }
  draw(p, layer) {
    for (const q of this.list) {
      if (q.delay > 0) continue;
      if (layer && (SOFT.has(q.k) || q.flag & PF.BACK ? "back" : "front") !== layer) continue;
      const k = q.life / q.max, x = q.x, y = q.y, sp = Math.hypot(q.vx, q.vy) || 1, ux = q.vx / sp, uy = q.vy / sp;
      switch (q.k) {
        case P.SPARK: {
          const S = this.sparks, head3 = k > 0.6 ? S[0] : k > 0.3 ? S[1] : S[2], len2 = Math.min(9, 1 + sp * 0.022);
          p.line(x - ux * len2, y - uy * len2, x - ux * len2 * 0.4, y - uy * len2 * 0.4, k > 0.5 ? head3 : S[S.length - 1]);
          p.line(x - ux * len2 * 0.45, y - uy * len2 * 0.45, x, y, head3);
          p.glow(x, y, 3, head3, 0.45 * k);
          break;
        }
        case P.MOTE: {
          const len2 = Math.min(16, 0.5 + sp * 0.026) * q.size, a = k < 0.35 ? k / 0.35 : 1;
          p.line(x - ux * len2, y - uy * len2, x - ux * len2 * 0.35, y - uy * len2 * 0.35, scale(q.col, 0.55), a);
          p.line(x - ux * len2 * 0.4, y - uy * len2 * 0.4, x, y, q.col, a);
          p.glow(x, y, 2.5 + q.size, q.col, 0.4 * k);
          break;
        }
        case P.STREAK: {
          const L5 = clamp(sp / 30, 1, 7);
          for (let d = L5; d >= 0; d -= 0.5) p.dot(x - ux * d, y - uy * d, d < 1 ? WHITE : d < L5 * 0.5 ? q.col : scale(q.col, 0.6), d < L5 * 0.5 ? 1 : 1.2 - d / L5);
          p.glow(x, y, 4, q.col, 0.4);
          break;
        }
        case P.FLAKE: {
          const a = Math.min(1, k * 3);
          p.dot(x, y, q.col, a);
          if (q.size > 1.3) for (const [dx, dy] of CROSS) p.dot(x + dx, y + dy, scale(q.col, 0.8), a * 0.8);
          break;
        }
        case P.VAPOUR: {
          const r = q.size * (0.6 + (1 - k) * 0.9);
          p.disc(x, y, r, q.col, Math.pow(k, 1.3) * 0.45);
          if (this.haze) p.glow(x, y, r * 1.8, this.haze, 0.16 * k);
          break;
        }
        case P.DUST:
          p.disc(x, y, q.size * (0.6 + (1 - k) * 0.9), q.col, Math.pow(k, 1.3) * 0.7);
          break;
        case P.SMOKE: {
          const age = 1 - k, big = q.flag & PF.BIG;
          const r = q.size * (0.65 + Math.min(1, age * 2.5) * 0.45 + age * (big ? 0.5 : 0.4));
          const a = Math.min(1, age * 12) * Math.min(1, k * 2.4) * (big ? 0.7 : 0.58);
          const c = q.col ? mix(q.col, rampAt(SMOKE_RAMP, age), age) : rampAt(SMOKE_RAMP, age * 1.05);
          p.disc(x, y, r, c, a * 0.45);
          p.disc(x + r * 0.05, y + r * 0.06, r * 0.74, c, a * 0.62);
          if (age < 0.5) p.disc(x - r * 0.22, y - r * 0.3, r * 0.5, mix(c, WHITE, 0.12), a * 0.4 * (1 - age * 2));
          break;
        }
        case P.FIRE: {
          const age = 1 - k, heat2 = Math.min(0.999, Math.pow(age, 0.62) + q.seed % 1 * 0.1), F = FIRE_RAMP, n = F.length;
          const idx = Math.min(n - 2, Math.floor(heat2 * (n - 1)));
          const r = q.size * (0.55 + 0.45 * Math.min(1, age * 7)) * (1 - age * 0.55), c = F[idx];
          if (idx >= n - 2) p.disc(x, y, r, c, Math.min(1, k * 3) * 0.85);
          else {
            p.circle(x, y, r, F[Math.min(n - 1, idx + 2)]);
            p.circle(x - r * 0.16, y - r * 0.22, r * 0.78, c);
            if (r > 1.6) p.circle(x, y - r * 0.9, r * 0.42, c);
            if (idx <= 3 && r > 1.8) p.circle(x - r * 0.28, y - r * 0.34, r * 0.36, F[Math.max(0, idx - 1)]);
            if (idx < 6) p.glow(x, y, r * 2.4 + 2, c, 0.18 * k);
          }
          break;
        }
        case P.BRAND:
          p.circle(x, y, 1.6, HOT[3]);
          p.px(x, y, Math.sin(this.t * 40 + q.seed) > 0 ? HOT[0] : HOT[1]);
          p.px(x + 1, y, HOT[1]);
          p.glow(x, y, 7, HOT[2], 0.45);
          break;
        case P.GRIT:
          if (k > 0.25 || k * 4 > 0.5) {
            p.px(x, y, q.col);
            if (q.size >= 2) p.px(x + 1, y, q.col), p.px(x, y + 1, scale(q.col, 0.8)), p.px(x + 1, y + 1, scale(q.col, 0.7));
          }
          break;
        case P.EMBER: {
          const c = k > 0.6 ? this.sparks[0] : k > 0.3 ? this.sparks[1] : this.sparks[2];
          if (k < 0.25 && Math.sin(this.t * 40 + q.seed) < 0) break;
          p.px(x, y, c);
          if (q.size > 1.5) p.px(x, y + 1, this.sparks[this.sparks.length - 1]);
          p.glow(x, y, 3 + q.size, c, 0.35 * k);
          break;
        }
        default: {
          const tw = 0.6 + 0.4 * Math.sin(this.t * (8 + q.seed % 5) + q.seed);
          if (q.size < 1) {
            if (tw * k > 0.25) p.px(x, y, tw > 0.8 ? WHITE : q.col);
            p.glow(x, y, 3, q.col, 0.4 * k * tw);
            break;
          }
          sparkle(p, x, y, q.size * tw * Math.min(1, k * 3), q.col, scale(q.col, 0.75), 0.5 * k * tw);
        }
      }
    }
  }
};
var Blazes = class {
  constructor(ps) {
    this.ps = ps;
    this.list = [];
  }
  add(x, y, life, power) {
    this.list.push({ x, y, life, max: life, acc: this.ps.R.next(), power });
  }
  get count() {
    return this.list.length;
  }
  update(dt) {
    const ps = this.ps, R = ps.R;
    for (let i = this.list.length - 1; i >= 0; i--) {
      const b = this.list[i];
      if ((b.life -= dt) <= 0) {
        this.list.splice(i, 1);
        continue;
      }
      const k = b.life / b.max, intensity = b.power * (k > 0.7 ? 1 : 0.35 + k / 0.7 * 0.65);
      for (b.acc += dt * (6 + 16 * intensity); b.acc > 1; b.acc--) {
        const s = R.range(1.2, 2.8) * intensity;
        ps.spawn(P.FIRE, b.x + R.range(-1.5, 1.5), b.y - s * 0.6, R.range(-6, 6), R.range(-30, -12), R.range(0.28, 0.6), 0, s, 0, PF.BACK | (R.chance(0.3) ? PF.SMOKES : 0));
        if (R.chance(0.06)) ps.spawn(P.EMBER, b.x, b.y - 1.5, R.range(-15, 15), R.range(-45, -15), R.range(0.6, 1.4), HOT[2], 1, 0, PF.BACK);
      }
    }
  }
  drawBack(p) {
    for (const b of this.list) {
      const k = b.life / b.max;
      p.px(b.x, b.y, k > 0.4 ? Math.sin(b.life * 31 + b.x) > 0 ? HOT[1] : HOT[2] : HOT[3]);
      p.glow(b.x, b.y, 6 + 5 * k * b.power, HOT[2], 0.3 * k * b.power);
    }
  }
};
var B = { SHARD: 0, CHUNK: 1, DRIP: 2 };
var Bits = class {
  constructor(opts = {}) {
    this.list = [];
    this.ground = opts.ground ?? (() => Infinity);
  }
  add(b) {
    const life = b.life ?? 1;
    this.list.push({ kind: B.SHARD, vx: 0, vy: 0, a: 0, va: 0, s: 1, c: WHITE, g: 1, drag: 0, bounce: 0, rest: false, ...b, life, max: life });
  }
  get count() {
    return this.list.length;
  }
  update(dt) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const b = this.list[i];
      if ((b.life -= dt) <= 0) {
        this.list.splice(i, 1);
        continue;
      }
      if (b.rest) continue;
      b.vy += GRAVITY * b.g * dt;
      b.vx -= b.vx * b.drag * dt;
      b.vy -= b.vy * b.drag * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.a += b.va * dt;
      const floor = this.ground(b.x), sp = b.vy;
      if (b.g <= 0 || b.y < floor || sp <= 0) continue;
      b.y = floor - 0.01;
      if (b.kind === B.DRIP) b.life = 0;
      else if (b.bounce > 0 && sp > 70) b.vy = -sp * b.bounce, b.vx *= 0.7, b.va *= 0.6;
      else b.rest = true, b.vx = b.vy = 0;
    }
  }
  draw(p) {
    for (const b of this.list) {
      const a = Math.min(1, b.life / 0.4), ca = Math.cos(b.a), sa = Math.sin(b.a);
      if (b.kind === B.SHARD) {
        for (let d = -b.s / 2; d <= b.s / 2; d += 0.5) p.dot(b.x + ca * d, b.y + sa * d, d > b.s / 2 - 0.6 ? WHITE : hex(b.c), a);
      } else if (b.kind === B.DRIP) {
        p.dot(b.x, b.y, hex(b.c), a);
        p.dot(b.x, b.y - 1, hex(b.c), a * 0.5);
      } else {
        const R = (b.ramp ?? ["#1c2030", "#3a4a66", "#6e86a8", "#a8c0dc", "#e8f2ff"]).map(hex), n = R.length;
        const x = Math.round(b.x), y = Math.round(b.y), r = Math.ceil(b.s) + 1;
        for (let py = -r; py <= r; py++)
          for (let px = -r; px <= r; px++) {
            const u = (px + 0.5) * ca + (py + 0.5) * sa, v = -(px + 0.5) * sa + (py + 0.5) * ca;
            const d = Math.abs(u) / b.s + Math.abs(v) / (b.s * 0.62);
            if (d > 1.3) continue;
            p.dot(x + px, y + py, d > 1 ? R[0] : v < 0 ? u < 0 ? R[n - 1] : R[n - 2] : u < 0 ? R[n - 3] : R[Math.max(1, n - 4)], a);
          }
      }
    }
  }
};
var Lights = class {
  constructor() {
    this.list = [];
  }
  add(x, y, r, color, k, life) {
    this.list.push({ x, y, r, color: hex(color), k, life, max: life });
  }
  update(dt) {
    for (let i = this.list.length - 1; i >= 0; i--) if ((this.list[i].life -= dt) <= 0) this.list.splice(i, 1);
  }
  draw(p) {
    for (const l of this.list) {
      const k = l.life / l.max;
      p.glow(l.x, l.y, l.r * (0.55 + 0.45 * k), l.color, l.k * k * k);
    }
  }
};
function sparkle(p, x, y, arm2, c, tip = c, k = 0.6) {
  const n = Math.round(arm2);
  if (n < 1) return;
  const X = Math.floor(x), Y2 = Math.floor(y);
  for (let d = 1; d <= n; d++) {
    const cc = d > n * 0.6 ? tip : c;
    for (const [dx, dy] of CROSS) p.px(X + dx * d, Y2 + dy * d, cc);
  }
  if (n >= 3) for (const [dx, dy] of DIAG) p.px(X + dx, Y2 + dy, c);
  if (n >= 6) for (const [dx, dy] of DIAG) p.px(X + dx * 2, Y2 + dy * 2, tip);
  p.px(X, Y2, WHITE);
  p.glow(x, y, 4 + n * 2, c, k);
}
function flare(p, x, y, L5, k, ramp3) {
  if (L5 < 1) return;
  const R = ramp3.map(hex), n = R.length;
  for (let i = 0; i < 8; i++) {
    const an = i * Math.PI / 4, len2 = i % 4 === 0 ? L5 : i % 2 === 0 ? L5 * 0.6 : L5 * 0.3, ca = Math.cos(an), sa = Math.sin(an);
    for (let d = 0; d <= len2; d += 0.5) {
      const u = d / len2;
      p.dot(x + ca * d, y + sa * d, u < 0.35 ? WHITE : u < 0.7 ? R[n - 2] : R[n - 3], u < 0.6 ? 1 : k * 1.5 * (1 - u) + 0.2);
    }
  }
}
function band(p, cx, cy, r, sy, th, k, ramp3, keep2 = () => true, hot = false) {
  if (r <= 0 || k <= 0) return;
  const R = ramp3.map(hex), n = R.length;
  for (let j = 0, m = Math.ceil(r * TAU * 1.2); j < m; j++) {
    const ang = j / m * TAU, ca = Math.cos(ang), sa = Math.sin(ang);
    if (!keep2(ang)) continue;
    for (let o = th; o >= 0; o -= 0.5) {
      const u = o / th, c = u < 0.15 ? hot ? WHITE : R[n - 1] : u < 0.4 ? R[n - 2] : u < 0.7 ? R[n - 3] : R[n - 4];
      p.dot(cx + ca * (r - o), cy + sa * (r - o) * sy, c, k * (u < 0.4 ? 1.2 : 1.15 - u));
    }
  }
}

// vendor/pixelfx/src/core/font.js
var MINI = {
  A: ".#.|#.#|###|#.#|#.#",
  B: "##.|#.#|##.|#.#|##.",
  C: ".##|#..|#..|#..|.##",
  D: "##.|#.#|#.#|#.#|##.",
  E: "###|#..|##.|#..|###",
  F: "###|#..|##.|#..|#..",
  G: ".##|#..|#.#|#.#|.##",
  H: "#.#|#.#|###|#.#|#.#",
  I: "###|.#.|.#.|.#.|###",
  J: "..#|..#|..#|#.#|.#.",
  K: "#.#|#.#|##.|#.#|#.#",
  L: "#..|#..|#..|#..|###",
  M: "#.#|###|###|#.#|#.#",
  N: "##.|#.#|#.#|#.#|#.#",
  O: ".#.|#.#|#.#|#.#|.#.",
  P: "##.|#.#|##.|#..|#..",
  Q: ".#.|#.#|#.#|##.|.##",
  R: "##.|#.#|##.|#.#|#.#",
  S: ".##|#..|.#.|..#|##.",
  T: "###|.#.|.#.|.#.|.#.",
  U: "#.#|#.#|#.#|#.#|###",
  V: "#.#|#.#|#.#|#.#|.#.",
  W: "#.#|#.#|###|###|#.#",
  X: "#.#|#.#|.#.|#.#|#.#",
  Y: "#.#|#.#|.#.|.#.|.#.",
  Z: "###|..#|.#.|#..|###",
  0: "###|#.#|#.#|#.#|###",
  1: ".#.|##.|.#.|.#.|###",
  2: "##.|..#|.#.|#..|###",
  3: "##.|..#|.#.|..#|##.",
  4: "#.#|#.#|###|..#|..#",
  5: "###|#..|##.|..#|##.",
  6: ".##|#..|###|#.#|###",
  7: "###|..#|.#.|.#.|.#.",
  8: "###|#.#|###|#.#|###",
  9: "###|#.#|###|..#|##.",
  "+": "...|.#.|###|.#.|...",
  "-": "...|...|###|...|...",
  "!": "#|#|#|.|#",
  "?": "##.|..#|.#.|...|.#.",
  ".": ".|.|.|.|#",
  ",": "..|..|..|.#|#.",
  ":": ".|#|.|#|.",
  "/": "..#|..#|.#.|#..|#..",
  "%": "#.#|..#|.#.|#..|#.#",
  x: "...|#.#|.#.|#.#|...",
  "*": "#.#|.#.|#.#|...|...",
  "'": "#|#|.|.|.",
  "(": ".#|#.|#.|#.|.#",
  ")": "#.|.#|.#|.#|#.",
  "<": "..#|.#.|#..|.#.|..#",
  ">": "#..|.#.|..#|.#.|#..",
  "=": "...|###|...|###|...",
  _: "...|...|...|...|###",
  "#": "#.#|###|#.#|###|#.#"
};
var BIG = {
  A: ".###.|#...#|#...#|#####|#...#|#...#|#...#",
  B: "####.|#...#|#...#|####.|#...#|#...#|####.",
  C: ".###.|#...#|#....|#....|#....|#...#|.###.",
  D: "####.|#...#|#...#|#...#|#...#|#...#|####.",
  E: "#####|#....|#....|####.|#....|#....|#####",
  F: "#####|#....|#....|####.|#....|#....|#....",
  G: ".###.|#...#|#....|#.###|#...#|#...#|.####",
  H: "#...#|#...#|#...#|#####|#...#|#...#|#...#",
  I: "###|.#.|.#.|.#.|.#.|.#.|###",
  J: "..###|...#.|...#.|...#.|...#.|#..#.|.##..",
  K: "#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#",
  L: "#....|#....|#....|#....|#....|#....|#####",
  M: "#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#",
  N: "#...#|#...#|##..#|#.#.#|#..##|#...#|#...#",
  O: ".###.|#...#|#...#|#...#|#...#|#...#|.###.",
  P: "####.|#...#|#...#|####.|#....|#....|#....",
  Q: ".###.|#...#|#...#|#...#|#.#.#|#..#.|.##.#",
  R: "####.|#...#|#...#|####.|#.#..|#..#.|#...#",
  S: ".####|#....|#....|.###.|....#|....#|####.",
  T: "#####|..#..|..#..|..#..|..#..|..#..|..#..",
  U: "#...#|#...#|#...#|#...#|#...#|#...#|.###.",
  V: "#...#|#...#|#...#|#...#|#...#|.#.#.|..#..",
  W: "#...#|#...#|#...#|#.#.#|#.#.#|#.#.#|.#.#.",
  X: "#...#|#...#|.#.#.|..#..|.#.#.|#...#|#...#",
  Y: "#...#|#...#|.#.#.|..#..|..#..|..#..|..#..",
  Z: "#####|....#|...#.|..#..|.#...|#....|#####",
  0: ".###.|#...#|#..##|#.#.#|##..#|#...#|.###.",
  1: ".#.|##.|.#.|.#.|.#.|.#.|###",
  2: ".###.|#...#|....#|...#.|..#..|.#...|#####",
  3: "#####|...#.|..#..|...#.|....#|#...#|.###.",
  4: "...#.|..##.|.#.#.|#..#.|#####|...#.|...#.",
  5: "#####|#....|####.|....#|....#|#...#|.###.",
  6: "..##.|.#...|#....|####.|#...#|#...#|.###.",
  7: "#####|....#|...#.|..#..|.#...|.#...|.#...",
  8: ".###.|#...#|#...#|.###.|#...#|#...#|.###.",
  9: ".###.|#...#|#...#|.####|....#|...#.|.##..",
  "!": "#|#|#|#|#|.|#",
  "?": ".###.|#...#|....#|...#.|..#..|.....|..#..",
  "+": ".....|..#..|..#..|#####|..#..|..#..|.....",
  "-": "....|....|....|####|....|....|....",
  ".": ".|.|.|.|.|.|#",
  ",": "..|..|..|..|..|.#|#.",
  ":": ".|.|#|.|.|#|.",
  "/": "....#|....#|...#.|..#..|.#...|#....|#....",
  "%": "##...|##..#|...#.|..#..|.#...|#..##|...##",
  x: ".....|.....|#...#|.#.#.|..#..|.#.#.|#...#",
  "*": ".....|..#..|#.#.#|.###.|#.#.#|..#..|.....",
  "'": "#|#|.|.|.|.|.",
  "<": "...#|..#.|.#..|#...|.#..|..#.|...#",
  ">": "#...|.#..|..#.|...#|..#.|.#..|#...",
  "=": "....|....|####|....|####|....|....",
  "(": "..#|.#.|#..|#..|#..|.#.|..#",
  ")": "#..|.#.|..#|..#|..#|.#.|#..",
  "#": ".#.#.|.#.#.|#####|.#.#.|#####|.#.#.|.#.#."
};
function build(table, h) {
  const out = {};
  for (const [ch, src] of Object.entries(table)) {
    const rows = src.split("|");
    out[ch] = { w: rows[0].length, rows: rows.map((r) => [...r].map((c) => c === "#")) };
    if (rows.length !== h) throw new Error(`glyph ${ch} has ${rows.length} rows, expected ${h}`);
  }
  return out;
}
var FONTS = {
  mini: { h: 5, space: 2, gap: 1, glyphs: build(MINI, 5) },
  big: { h: 7, space: 3, gap: 1, glyphs: build(BIG, 7) }
};
function textWidth(str, font = "mini") {
  const F = FONTS[font];
  let w = 0;
  for (const ch of String(str)) {
    const g = F.glyphs[ch] ?? F.glyphs[ch.toUpperCase()];
    w += (g ? g.w : F.space) + F.gap;
  }
  return Math.max(0, w - F.gap);
}
function rasterText(str, font, plot2) {
  const F = FONTS[font];
  let x = 0;
  for (const ch of String(str)) {
    const g = F.glyphs[ch] ?? F.glyphs[ch.toUpperCase()];
    if (!g) {
      x += F.space + F.gap;
      continue;
    }
    for (let r = 0; r < F.h; r++) for (let c = 0; c < g.w; c++) if (g.rows[r][c]) plot2(x + c, r);
    x += g.w + F.gap;
  }
}

// vendor/pixelfx/src/core/painter.js
var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
var OUT = { c: 0, a: 1, l: 0, k: 0 };
var sprites = /* @__PURE__ */ new WeakMap();
var call = (v, ...args) => typeof v === "function" ? v(...args) : v;
var Painter = class {
  constructor(frame2) {
    this.frame = frame2;
    this.reset();
  }
  /** Re-read the frame and clear placement, fade and light strength. */
  reset() {
    const f = this.frame;
    this.w = f.w;
    this.h = f.h;
    this.ox = f.ox | 0;
    this.oy = f.oy | 0;
    this.C = f.color;
    this.L = f.light;
    this.tx = 0;
    this.ty = 0;
    this.fx = 1;
    this.cs = 1;
    this.sn = 0;
    this.fade = 1;
    this.lightK = 1;
    this.layer = "front";
    return this;
  }
  /** Put the effect's origin at (x, y) in frame space, mirrored if flip, rotated by angle (radians). */
  place(x, y, flip = false, angle = 0) {
    this.tx = x;
    this.ty = y;
    this.fx = flip ? -1 : 1;
    this.cs = Math.cos(angle);
    this.sn = Math.sin(angle);
    return this;
  }
  // ---- transforms: local (effect) space <-> screen (frame) space
  toX(x, y) {
    return this.tx + x * this.fx * this.cs - y * this.sn;
  }
  toY(x, y) {
    return this.ty + x * this.fx * this.sn + y * this.cs;
  }
  fromX(sx, sy) {
    const dx = sx - this.tx, dy = sy - this.ty;
    return (dx * this.cs + dy * this.sn) * this.fx;
  }
  fromY(sx, sy) {
    const dx = sx - this.tx, dy = sy - this.ty;
    return -dx * this.sn + dy * this.cs;
  }
  // the screen pixel of the local pixel cell holding (x, y): mirrors and rotations land on whole cells
  cellX(x, y) {
    return Math.floor(this.toX(Math.floor(x) + 0.5, Math.floor(y) + 0.5));
  }
  cellY(x, y) {
    return Math.floor(this.toY(Math.floor(x) + 0.5, Math.floor(y) + 0.5));
  }
  // ---- raw writes, screen space, whole pixels. Color 0 means "nothing": it never erases what's there.
  put(sx, sy, c, a = 1) {
    if (!c) return;
    a *= this.fade;
    if (a < 1 && a <= BAYER[(sy & 3) << 2 | sx & 3]) return;
    const x = sx - this.ox, y = sy - this.oy;
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    this.C[y * this.w + x] = c;
  }
  add(sx, sy, c, k = 1) {
    k *= this.fade * this.lightK;
    if (k <= 4e-3) return;
    const x = sx - this.ox, y = sy - this.oy;
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = y * this.w + x, d = this.L[i];
    const r = Math.min(255, (d & 255) + (c & 255) * k) | 0;
    const g = Math.min(255, (d >>> 8 & 255) + (c >>> 8 & 255) * k) | 0;
    const b = Math.min(255, (d >>> 16 & 255) + (c >>> 16 & 255) * k) | 0;
    this.L[i] = 255 << 24 | b << 16 | g << 8 | r;
  }
  /**
   * Blend a color over what's there at alpha a (0..1), keeping the result's own alpha: soft smoke, vapour and
   * mist. Use dithered dot() for hard pixel fades and blend() for translucent volumes.
   */
  blendPx(sx, sy, c, a) {
    a *= this.fade;
    if (!c || a <= 4e-3) return;
    const x = sx - this.ox, y = sy - this.oy;
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = y * this.w + x, d = this.C[i], da = (d >>> 24) / 255, oa = a + da * (1 - a), k = a / oa;
    const ch = (s) => (c >>> s & 255) * k + (d >>> s & 255) * (1 - k) & 255;
    this.C[i] = (oa * 255 & 255) << 24 | ch(16) << 16 | ch(8) << 8 | ch(0);
  }
  /** Translucent pixel at a local point. */
  blend(x, y, c, a) {
    this.blendPx(this.cellX(x, y), this.cellY(x, y), c, a);
  }
  /** A translucent disc: puffs of smoke, vapour, dust. c and a may be functions of (d: 0 center..1 rim, angle). */
  disc(cx, cy, r, c, a) {
    if (r < 0.5) return this.blend(cx, cy, call(c, 0, 0), call(a, 0, 0));
    this.each(cx - r, cy - r, cx + r, cy + r, (x, y, sx, sy) => {
      const dx = x - cx, dy = y - cy, d2 = dx * dx + dy * dy;
      if (d2 > r * r) return;
      const d = Math.sqrt(d2) / r, ang = Math.atan2(dy, dx);
      this.blendPx(sx, sy, call(c, d, ang), call(a, d, ang));
    });
  }
  /** Read back the color under a local point (0 if empty). */
  get(x, y) {
    const sx = this.cellX(x, y) - this.ox, sy = this.cellY(x, y) - this.oy;
    return sx < 0 || sy < 0 || sx >= this.w || sy >= this.h ? 0 : this.C[sy * this.w + sx];
  }
  // ---- pixels
  /** One opaque pixel. */
  px(x, y, c) {
    this.put(this.cellX(x, y), this.cellY(x, y), c, 1);
  }
  /** One pixel at alpha a (0..1), faded by ordered dither. */
  dot(x, y, c, a = 1) {
    if (a > 0) this.put(this.cellX(x, y), this.cellY(x, y), c, a);
  }
  /** Add light to one pixel. */
  light(x, y, c, k = 1) {
    this.add(this.cellX(x, y), this.cellY(x, y), c, k);
  }
  /**
   * Visit every screen pixel whose center falls in the local box [x0, x1] x [y0, y1], with that center in
   * local space: fn(lx, ly, sx, sy). The basis of every filled shape, so shapes mirror and rotate exactly.
   */
  each(x0, y0, x1, y1, fn) {
    let ax = Infinity, bx = -Infinity, ay = Infinity, by = -Infinity;
    for (let k = 0; k < 4; k++) {
      const x = k & 1 ? x1 : x0, y = k & 2 ? y1 : y0, sx = this.toX(x, y), sy = this.toY(x, y);
      if (sx < ax) ax = sx;
      if (sx > bx) bx = sx;
      if (sy < ay) ay = sy;
      if (sy > by) by = sy;
    }
    const sx0 = Math.max(Math.floor(ax), this.ox), sx1 = Math.min(Math.ceil(bx), this.ox + this.w - 1);
    const sy0 = Math.max(Math.floor(ay), this.oy), sy1 = Math.min(Math.ceil(by), this.oy + this.h - 1);
    for (let sy = sy0; sy <= sy1; sy++)
      for (let sx = sx0; sx <= sx1; sx++) {
        const cx = sx + 0.5, cy = sy + 0.5;
        fn(this.fromX(cx, cy), this.fromY(cx, cy), sx, sy);
      }
  }
  /**
   * A pixel shader over a local box. fn(x, y, out) returns a color, or sets out.c (color), out.a (alpha),
   * out.l (light color, defaults to out.c) and out.k (light amount). Return nothing to leave the pixel alone.
   */
  shade(x0, y0, x1, y1, fn) {
    const o = OUT;
    this.each(x0, y0, x1, y1, (lx, ly, sx, sy) => {
      o.c = 0;
      o.a = 1;
      o.l = 0;
      o.k = 0;
      const c = fn(lx, ly, o) || o.c;
      if (c) this.put(sx, sy, c, o.a);
      if (o.k > 0) this.add(sx, sy, o.l || c, o.k);
    });
  }
  // ---- shapes. Colors (c) and alphas (a) can be numbers or functions of the shape's own coordinates.
  /** 1 px line. c and a may be functions of u (0 at the start, 1 at the end). */
  line(x0, y0, x1, y1, c, a = 1) {
    let sx = this.cellX(x0, y0), sy = this.cellY(x0, y0);
    const ex = this.cellX(x1, y1), ey = this.cellY(x1, y1);
    const dx = Math.abs(ex - sx), dy = -Math.abs(ey - sy), stepx = sx < ex ? 1 : -1, stepy = sy < ey ? 1 : -1;
    const n = Math.max(dx, -dy) || 1, fc = typeof c === "function", fa = typeof a === "function";
    let err = dx + dy, i = 0;
    for (; ; ) {
      const u = i++ / n;
      this.put(sx, sy, fc ? c(u) : c, fa ? a(u) : a);
      if (sx === ex && sy === ey) break;
      const e2 = 2 * err;
      if (e2 >= dy) {
        err += dy;
        sx += stepx;
      }
      if (e2 <= dx) {
        err += dx;
        sy += stepy;
      }
    }
  }
  /** Lines through a list of points [[x, y], ...]. */
  polyline(pts, c, a = 1) {
    for (let i = 1; i < pts.length; i++) this.line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, a);
  }
  /** Thick segment with round ends. c and a may be functions of (u along, v across: 0 center, 1 edge). */
  beam(x0, y0, x1, y1, width2, c, a = 1) {
    const r = width2 / 2, dx = x1 - x0, dy = y1 - y0, L22 = dx * dx + dy * dy || 1e-9;
    this.shade(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y, o) => {
      const u = clamp(((x - x0) * dx + (y - y0) * dy) / L22), px = x0 + dx * u - x, py = y0 + dy * u - y;
      const d2 = px * px + py * py;
      if (d2 > r * r) return;
      const v = Math.sqrt(d2) / r;
      o.c = call(c, u, v);
      o.a = call(a, u, v);
    });
  }
  /** Filled disc. c and a may be functions of (d: 0 center to 1 rim, angle). */
  circle(cx, cy, r, c, a = 1) {
    if (r < 0.6) return this.dot(cx, cy, call(c, 0, 0), call(a, 0, 0));
    this.shade(cx - r, cy - r, cx + r, cy + r, (x, y, o) => {
      const dx = x - cx, dy = y - cy, d2 = dx * dx + dy * dy;
      if (d2 > r * r) return;
      const d = Math.sqrt(d2) / r, ang = Math.atan2(dy, dx);
      o.c = call(c, d, ang);
      o.a = call(a, d, ang);
    });
  }
  /** Ellipse. c and a may be functions of (d: 0 center to 1 rim, angle). */
  ellipse(cx, cy, rx, ry, c, a = 1) {
    if (rx <= 0 || ry <= 0) return;
    this.shade(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, o) => {
      const dx = (x - cx) / rx, dy = (y - cy) / ry, d2 = dx * dx + dy * dy;
      if (d2 > 1) return;
      const d = Math.sqrt(d2), ang = Math.atan2(dy, dx);
      o.c = call(c, d, ang);
      o.a = call(a, d, ang);
    });
  }
  /** Ring from radius r - w to r. c and a may be functions of (v: 0 inner to 1 outer, angle). */
  ring(cx, cy, r, w, c, a = 1) {
    const r0 = Math.max(0, r - w);
    this.shade(cx - r, cy - r, cx + r, cy + r, (x, y, o) => {
      const dx = x - cx, dy = y - cy, d2 = dx * dx + dy * dy;
      if (d2 > r * r || d2 < r0 * r0) return;
      const v = w > 0 ? (Math.sqrt(d2) - r0) / (r - r0 || 1) : 1, ang = Math.atan2(dy, dx);
      o.c = call(c, v, ang);
      o.a = call(a, v, ang);
    });
  }
  /**
   * Band of a ring from angle a0 to a1 (radians, a1 > a0), radius r - w to r: the slash and smear shape.
   * c and a may be functions of (u: 0 at a0 to 1 at a1, v: 0 inner to 1 outer). w can be a function of u
   * for a crescent that tapers at both ends.
   */
  arc(cx, cy, r, w, a0, a1, c, a = 1) {
    const span = a1 - a0, wf = typeof w === "function";
    this.shade(cx - r, cy - r, cx + r, cy + r, (x, y, o) => {
      const dx = x - cx, dy = y - cy, d = Math.sqrt(dx * dx + dy * dy);
      if (d > r) return;
      let ang = Math.atan2(dy, dx) - a0;
      ang -= Math.floor(ang / (Math.PI * 2)) * Math.PI * 2;
      if (ang > span) return;
      const u = ang / span, ww = wf ? w(u) : w;
      if (ww <= 0 || d < r - ww) return;
      const v = (d - (r - ww)) / ww;
      o.c = call(c, u, v);
      o.a = call(a, u, v);
    });
  }
  /** Filled rectangle. */
  rect(x, y, w, h, c, a = 1) {
    if (this.sn === 0) {
      const X0 = Math.round(x), Y0 = Math.round(y), X1 = Math.round(x + w), Y1 = Math.round(y + h);
      for (let yy = Y0; yy < Y1; yy++) for (let xx = X0; xx < X1; xx++) this.put(this.cellX(xx, yy), this.cellY(xx, yy), c, a);
      return;
    }
    this.shade(x, y, x + w, y + h, (lx, ly, o) => {
      if (lx < x || ly < y || lx >= x + w || ly >= y + h) return;
      o.c = c;
      o.a = a;
    });
  }
  /** Filled polygon from points [[x, y], ...] (even-odd rule). */
  poly(pts, c, a = 1) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const [x, y] of pts) {
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    const n = pts.length;
    this.shade(x0, y0, x1, y1, (x, y, o) => {
      let inside = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const [xi, yi] = pts[i], [xj, yj] = pts[j];
        if (yi > y !== yj > y && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return;
      o.c = call(c, x, y);
      o.a = call(a, x, y);
    });
  }
  tri(x0, y0, x1, y1, x2, y2, c, a = 1) {
    this.poly([[x0, y0], [x1, y1], [x2, y2]], c, a);
  }
  // ---- light
  /** Radial glow into the light buffer: k at the center, falling to 0 at radius r. */
  glow(x, y, r, c, k = 0.5) {
    if (r < 1 || k * this.fade * this.lightK <= 4e-3) return;
    const cx = this.toX(x, y), cy = this.toY(x, y);
    const x0 = Math.max(this.ox, Math.floor(cx - r)), x1 = Math.min(this.ox + this.w - 1, Math.ceil(cx + r));
    const y0 = Math.max(this.oy, Math.floor(cy - r)), y1 = Math.min(this.oy + this.h - 1, Math.ceil(cy + r));
    for (let sy = y0; sy <= y1; sy++) {
      const dy = (sy + 0.5 - cy) / r;
      for (let sx = x0; sx <= x1; sx++) {
        const dx = (sx + 0.5 - cx) / r, d = dx * dx + dy * dy;
        if (d >= 1) continue;
        const f = 1 - Math.sqrt(d);
        this.add(sx, sy, c, f * f * k);
      }
    }
  }
  /** Glow around a segment (a soft beam of light). */
  glowLine(x0, y0, x1, y1, r, c, k = 0.5) {
    if (r < 1 || k * this.fade * this.lightK <= 4e-3) return;
    const ax = this.toX(x0, y0), ay = this.toY(x0, y0), bx = this.toX(x1, y1), by = this.toY(x1, y1);
    const dx = bx - ax, dy = by - ay, L22 = dx * dx + dy * dy || 1e-9;
    const X0 = Math.max(this.ox, Math.floor(Math.min(ax, bx) - r)), X1 = Math.min(this.ox + this.w - 1, Math.ceil(Math.max(ax, bx) + r));
    const Y0 = Math.max(this.oy, Math.floor(Math.min(ay, by) - r)), Y1 = Math.min(this.oy + this.h - 1, Math.ceil(Math.max(ay, by) + r));
    for (let sy = Y0; sy <= Y1; sy++)
      for (let sx = X0; sx <= X1; sx++) {
        const px = sx + 0.5, py = sy + 0.5, u = clamp(((px - ax) * dx + (py - ay) * dy) / L22);
        const ex = ax + dx * u - px, ey = ay + dy * u - py, d = Math.sqrt(ex * ex + ey * ey) / r;
        if (d >= 1) continue;
        const f = 1 - d;
        this.add(sx, sy, c, f * f * k);
      }
  }
  /** Glow hugging a circle of radius R (a shockwave's light), falling off over width r. */
  glowRing(x, y, R, r, c, k = 0.5) {
    if (r < 1 || k * this.fade * this.lightK <= 4e-3) return;
    const cx = this.toX(x, y), cy = this.toY(x, y), E = R + r;
    const ringY0 = Math.max(this.oy, Math.floor(cy - E)), ringY1 = Math.min(this.oy + this.h - 1, Math.ceil(cy + E));
    const ringX0 = Math.max(this.ox, Math.floor(cx - E)), ringX1 = Math.min(this.ox + this.w - 1, Math.ceil(cx + E));
    for (let sy = ringY0; sy <= ringY1; sy++)
      for (let sx = ringX0; sx <= ringX1; sx++) {
        const d = Math.abs(Math.hypot(sx + 0.5 - cx, sy + 0.5 - cy) - R) / r;
        if (d >= 1) continue;
        const f = 1 - d;
        this.add(sx, sy, c, f * f * k);
      }
  }
  // ---- sprites, text, masks
  /**
   * A little sprite from strings: rows like ["..##..", ".#oo#."], pal maps characters to colors
   * ({ "#": "#222034", o: 0xff... }); "." and " " are empty. Top-left at (x, y).
   * opts: { scale, a, flip (mirror left-right), flipY (upside down), tint (draw every pixel in one color) }.
   */
  sprite(rows, pal, x, y, opts = {}) {
    let s = sprites.get(rows);
    if (!s) sprites.set(rows, s = rows.map((r) => [...r]));
    const k = opts.scale ?? 1, a = opts.a ?? 1, W3 = s[0]?.length ?? 0, cache = {};
    for (let r = 0; r < s.length; r++)
      for (let q = 0; q < s[r].length; q++) {
        const ch = s[r][q];
        if (ch === "." || ch === " ") continue;
        let c = opts.tint;
        if (c === void 0) {
          c = cache[ch];
          if (c === void 0) c = cache[ch] = pal[ch] === void 0 ? 0 : hex(pal[ch]);
        }
        if (!c) continue;
        const col = opts.flip ? W3 - 1 - q : q, row = opts.flipY ? s.length - 1 - r : r;
        if (k === 1) this.dot(x + col, y + row, c, a);
        else this.rect(x + col * k, y + row * k, k, k, c, a);
      }
  }
  /**
   * Pixel text. opts: { font: "mini" (3x5) | "big" (5x7), scale, align: "left" | "center" | "right",
   * outline: color, shadow: color, a }. (x, y) is the top of the text, at the left, center or right.
   */
  text(str, x, y, c, opts = {}) {
    const font = opts.font ?? "mini", k = opts.scale ?? 1, a = opts.a ?? 1, w = textWidth(str, font) * k;
    const left = Math.round(opts.align === "center" ? x - w / 2 : opts.align === "right" ? x - w : x), top = Math.round(y);
    const ol = opts.outline, sh = opts.shadow;
    if (ol !== void 0) rasterText(str, font, (gx, gy) => this.rect(left + gx * k - 1, top + gy * k - 1, k + 2, k + 2, ol, a));
    if (sh !== void 0) rasterText(str, font, (gx, gy) => this.rect(left + gx * k + 1, top + gy * k + 1, k, k, sh, a));
    rasterText(str, font, (gx, gy) => this.rect(left + gx * k, top + gy * k, k, k, call(c, gx, gy), a));
  }
  /** Size of text in pixels: [w, h]. */
  measure(str, opts = {}) {
    const k = opts.scale ?? 1;
    return [textWidth(str, opts.font ?? "mini") * k, FONTS[opts.font ?? "mini"].h * k];
  }
  /** Fill a mask ({ w, h, data }) with its top-left at (x, y). c may be a function of (mx, my). */
  mask(m, x, y, c, a = 1) {
    for (let my = 0; my < m.h; my++)
      for (let mx = 0; mx < m.w; mx++) if (m.data[my * m.w + mx]) this.dot(x + mx, y + my, call(c, mx, my), call(a, mx, my));
  }
  /** The 1 px outline just outside a mask. */
  outline(m, x, y, c, a = 1) {
    const at3 = (mx, my) => mx >= 0 && my >= 0 && mx < m.w && my < m.h && m.data[my * m.w + mx];
    for (let my = -1; my <= m.h; my++)
      for (let mx = -1; mx <= m.w; mx++)
        if (!at3(mx, my) && (at3(mx - 1, my) || at3(mx + 1, my) || at3(mx, my - 1) || at3(mx, my + 1)))
          this.dot(x + mx, y + my, call(c, mx, my), call(a, mx, my));
  }
};

// vendor/pixelfx/src/core/actor.js
var HERO = [
  "....kkkkk...",
  "..kkhhhhhk..",
  ".khhhhhhhhk.",
  ".khhhhhhhhhk",
  ".khhssssshhk",
  ".khsessesshk",
  ".khsessesshk",
  "..ksssssssk.",
  "...kkSSSkk..",
  "..kttttttk..",
  ".kttTttTttk.",
  ".ksttTTttsk.",
  ".kstttttttk.",
  "..kbbbbbbk..",
  "..kppkkppk..",
  "..kppk.kppk.",
  "..kppk.kppk.",
  "..koook.kook",
  "..kkkkk.kkkk"
];
var HERO_PAL = {
  k: "#17121f",
  h: "#7a4128",
  s: "#f3c49d",
  S: "#c98b6c",
  e: "#17121f",
  t: "#5f6f94",
  T: "#46536f",
  b: "#8a5a32",
  p: "#38334a",
  o: "#6a4030",
  // the 2x character's extra detail
  H: "#a35d34",
  w: "#ffffff",
  m: "#a3564a",
  g: "#e8c060",
  L: "#7f90b6",
  O: "#8f5a3f",
  P: "#4b4560",
  // the scarf
  c: "#f53cd1",
  C: "#ff8fe6",
  D: "#a31f8a"
};
var DUMMY_PAL = {
  k: "#0e0c14",
  A: "#e4e6ec",
  B: "#b6b9c3",
  C: "#868995",
  D: "#5c5e6a",
  E: "#6e707c",
  F: "#4b4d58",
  G: "#34353f",
  J: "#2a2b33",
  m: "#f53cd1"
};
var HERO2 = [
  "...........kkk..........",
  "..........kAABk.........",
  ".........kAAABJk........",
  ".........kABBJJk........",
  ".........kBBBJCDk.......",
  ".........kBCJDDDk.......",
  ".........kkJJJDk........",
  ".......kkkkABBJCkk......",
  "......kAABCJBCCCkDk.....",
  "......kABBCJCCCmDkDk....",
  "......kBBCDDJCDDDkDk....",
  "......kABCDJDDDDDkk.....",
  ".....kAABDkDDDDJkk......",
  ".....kABCDkDDJJGkk......",
  ".....kABCkJJJGGGkk......",
  "....kJJCDkFFFGGGk.......",
  "....kAJJDkJJJGGGk.......",
  "....kJCJJkABBJGGk.......",
  ".....kJCCkBBCDJJJk......",
  ".....kCCCJBBCDJJDk......",
  ".....kCCCDJCCDkJDDk.....",
  "......kCDDJBCDkDDDk.....",
  ".......kDJJJCDkDDDkk....",
  ".......kJBCJCDkDDDkk....",
  ".......kBDJBCDkCDDkk....",
  "........kJJBCDkCDDk.....",
  "........kBBBCDkCCDDk....",
  "........kBBBCDkCCDDk....",
  ".........kBBCDkJDDDk....",
  "........kBJJJJkCJJJk....",
  "........kBBCCDkCCDDk....",
  "........kBBCDDkCDDk.....",
  "........kBBCDkCCDDk.....",
  "........kBCCDkCCDDk.....",
  "........kBCDDkCDDDk.....",
  ".......kJBCJkkkDJkkkk...",
  ".......kAJJAAAAkCCCCCk..",
  "........kkkkkkkkkkkkk..."
];
function maskOf(rows, k = 1) {
  const h = rows.length * k, w = rows[0].length * k, data = new Uint8Array(w * h);
  rows.forEach((r, y) => [...r].forEach((ch, x) => {
    if (ch === ".") return;
    for (let j = 0; j < k * k; j++) data[(y * k + (j / k | 0)) * w + x * k + j % k] = 1;
  }));
  return { w, h, data };
}
var MASKS = { 1: maskOf(HERO, 1), 2: maskOf(HERO2, 1) };
function pixelsOf(rows, pal) {
  const w = rows[0].length, data = new Uint32Array(w * rows.length);
  rows.forEach((r, y) => [...r].forEach((ch, x) => data[y * w + x] = ch === "." ? 0 : hex(pal[ch])));
  return data;
}
var PIXELS = { 1: pixelsOf(HERO, HERO_PAL), 2: pixelsOf(HERO2, DUMMY_PAL) };
function stockActor(k = 1) {
  k = k === 2 ? 2 : 1;
  const m = MASKS[k], x = -Math.floor(m.w / 2), y = -m.h;
  return { mask: m, pixels: PIXELS[k], x, y, w: m.w, h: m.h, k, head: [0, y], chest: [0, k === 2 ? -26 : y + 11], ...k === 2 ? { eyes: [[13, 3], [15, 3]] } : {} };
}

// vendor/pixelfx/src/core/fx.js
function createFrame(w, h, ox = 0, oy = 0) {
  return { w, h, ox, oy, color: new Uint32Array(w * h), light: new Uint32Array(w * h) };
}
function clearFrame(f) {
  f.color.fill(0);
  f.light.fill(0);
  return f;
}
var painters = /* @__PURE__ */ new WeakMap();
function painterFor(frame2) {
  let p = painters.get(frame2);
  if (!p) painters.set(frame2, p = new Painter(frame2));
  return p.reset();
}
var FADE = 0.3;
var isRamp = (v) => Array.isArray(v) && v.length > 0 && v.every((c) => typeof c === "number" || /^#[0-9a-f]{3,8}$/i.test(c));
function resolveOptions(meta51, o = {}) {
  const opts = { ...meta51.options ?? {}, ...o };
  for (const [k, def] of Object.entries(meta51.options ?? {}))
    if (isRamp(def) && isRamp(o[k]) && o[k].length !== def.length) opts[k] = fit(o[k], def.length).map(toHex);
  if (meta51.actor && !opts.actor) opts.actor = stockActor(meta51.actor === 2 ? 2 : 1);
  return opts;
}
function createFx(mod, o = {}) {
  const meta51 = mod.meta ?? {};
  const opts = resolveOptions(meta51, o);
  const impl = mod.create ? mod.create(opts) : mod;
  const D9 = meta51.duration ?? 1;
  let t = 0, stopAt = Infinity;
  return {
    meta: meta51,
    options: opts,
    get t() {
      return t;
    },
    update(dt) {
      t += dt;
      if (!impl.update) return;
      const n = Math.max(1, Math.ceil(dt * 120 - 1e-9));
      for (let i = 0; i < n; i++) impl.update(dt / n, opts);
    },
    draw(frame2, layer) {
      const p = painterFor(frame2);
      p.place(opts.x ?? 0, opts.y ?? 0, !!opts.flip, opts.angle ?? 0);
      p.fade = stopAt === Infinity ? 1 : clamp(1 - (t - stopAt) / FADE);
      p.lightK = (opts.light ?? 1) * (frame2.lightScale ?? 1);
      const tt = meta51.loop ? t % D9 : Math.min(t, D9);
      if (layer !== "front" && impl.drawBack) {
        p.layer = "back";
        impl.drawBack(p, tt, opts);
      }
      if (layer !== "back") {
        p.layer = "front";
        impl.draw(p, tt, opts);
      }
    },
    /** Let it end: loops fade out, one-shots cut short. */
    stop() {
      if (stopAt === Infinity) stopAt = t;
    },
    done() {
      return t - stopAt >= FADE || !meta51.loop && t >= D9;
    }
  };
}

// vendor/pixelfx/src/core/scene.js
var SKY = hex("#15131d");
var SKY_TOP = hex("#0d0b14");
var SKY_LOW = hex("#221d33");
var FLOOR_EDGE = hex("#4a4263");
var FLOOR = hex("#2b2639");
var FLOOR_DARK = hex("#211d2d");
var MORTAR = hex("#1a1724");

// vendor/pixelfx/src/core/rig.js
var PAL2 = Object.fromEntries(Object.entries(DUMMY_PAL).map(([k, v]) => [k, hex(v) >>> 0]));
var INK2 = PAL2.k;
var SEAM = PAL2.J;
var MARK = PAL2.m;
var SHELL = [PAL2.A, PAL2.B, PAL2.C, PAL2.D];
var CORE = [PAL2.E, PAL2.F, PAL2.G, PAL2.G];
var DEG = Math.PI / 180;
var add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
var sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
var mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
var dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
var cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
var len = (a) => Math.hypot(a[0], a[1], a[2]);
var unit = (a) => mul(a, 1 / (len(a) || 1e-6));
var rotY = (t) => {
  const c = Math.cos(t), s = Math.sin(t);
  return [c, 0, s, 0, 1, 0, -s, 0, c];
};
var rotZ = (t) => {
  const c = Math.cos(t), s = Math.sin(t);
  return [c, -s, 0, s, c, 0, 0, 0, 1];
};
var mm = (A2, B3) => {
  const o = new Array(9);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = A2[r * 3] * B3[c] + A2[r * 3 + 1] * B3[3 + c] + A2[r * 3 + 2] * B3[6 + c];
  return o;
};
var mv = (M2, v) => [M2[0] * v[0] + M2[1] * v[1] + M2[2] * v[2], M2[3] * v[0] + M2[4] * v[1] + M2[5] * v[2], M2[6] * v[0] + M2[7] * v[1] + M2[8] * v[2]];
var clamp01 = (v) => Math.max(0, Math.min(1, v));
var M = {
  pelvis: 19.7,
  spine1: 2.8,
  spine2: 4.6,
  shoulderUp: 2.5,
  shoulderOut: 5.9,
  neckUp: 4,
  headUp: 3.1,
  hipDown: 1.1,
  hipOut: 2.8,
  thigh: 8.6,
  shin: 8.3,
  upper: 7.6,
  fore: 7.4,
  turn: 36 * DEG
};
var STAND = { lean: 0, crouch: 0, yaw: 0, fx: -3, fy: -15, bx: 5, by: -15, ffx: -2, ffy: -4, fbx: 3, fby: -4 };
function ik(a, target, L1, L22, pole) {
  let to = sub(target, a), d = len(to);
  const reach = L1 + L22 - 0.02;
  if (d > reach) {
    to = mul(to, reach / d);
    d = reach;
  }
  const u = unit(to), along2 = (L1 * L1 - L22 * L22 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - along2 * along2));
  let v = sub(pole, mul(u, dot(pole, u)));
  v = len(v) < 1e-4 ? unit(cross(u, [0, 0, 1])) : unit(v);
  return { joint: add(a, add(mul(u, along2), mul(v, h))), end: add(a, to), u, v };
}
function frame(t, R) {
  return { t, R };
}
function boneFrame(a, b, pole) {
  const x = unit(sub(b, a));
  let y = sub(pole, mul(x, dot(pole, x)));
  y = len(y) < 1e-4 ? unit(cross(x, [0, 0, 1])) : unit(y);
  const z = cross(x, y);
  return frame(a, [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]);
}
var weaponOf = (name) => WEAPONS[name];
function solve(pose3) {
  const q = { ...STAND, ...pose3 }, lean = q.lean, W3 = q.weapon && weaponOf(q.weapon), OW = q.offWeapon && weaponOf(q.offWeapon);
  const sa = q.sa ?? 0, wl = q.wl ?? 1, axisZ = Math.sqrt(Math.max(0, 1 - wl * wl)) * (q.wz ?? 1);
  const axis2 = [Math.cos(sa) * wl, -Math.sin(sa) * wl, axisZ], side = [-Math.sin(sa), -Math.cos(sa), 0];
  const two = !!(q.two && W3), nearZ = q.fz ?? (two ? 3 : 4.5);
  const fwd = (q.fx - STAND.fx) / 24, farFwd = two ? 0 : (q.bx - STAND.bx) / 22;
  let turn2 = M.turn + (fwd >= 0 ? -44 * DEG * Math.min(1, fwd) : 28 * DEG * Math.min(1, -fwd * 1.8));
  turn2 += (farFwd > 0 ? 34 * DEG * Math.min(1, farFwd) : 0) + (q.twist ?? 0) * 4 * DEG;
  if (q.turn !== void 0) turn2 = q.turn;
  const hipTurn = M.turn + (turn2 - M.turn) * 0.45, tilt = Math.atan2(lean, 13);
  const Rp = mm(rotZ(-tilt * 0.25), rotY(-hipTurn)), Rc = mm(rotZ(-tilt), rotY(-turn2));
  const ankleN = [q.ffx, -q.ffy - 1.8, q.fzz ?? 2.4], ankleF = [q.fbx, -q.fby - 1.8, q.bzz ?? -2.4];
  let pelvis = [lean * 0.2, M.pelvis - q.crouch, 0];
  const hipAt = (s) => add(pelvis, mv(Rp, [0, -M.hipDown, s * M.hipOut]));
  const maxLeg = (M.thigh + M.shin) * 0.995;
  for (const [s, a] of [[1, ankleN], [-1, ankleF]]) {
    const h = hipAt(s), dx = h[0] - a[0], dz = h[2] - a[2], flat = dx * dx + dz * dz;
    if (flat < maxLeg * maxLeg) {
      const top = a[1] + Math.sqrt(maxLeg * maxLeg - flat);
      if (h[1] > top) pelvis = [pelvis[0], pelvis[1] - (h[1] - top), pelvis[2]];
    }
  }
  const waist = add(pelvis, [Math.sin(tilt * 0.45) * M.spine1, Math.cos(tilt * 0.45) * M.spine1, 0]);
  const chest = add(waist, [Math.sin(tilt) * M.spine2, Math.cos(tilt) * M.spine2, 0]);
  const neck = add(chest, mv(Rc, [0, M.neckUp, 0]));
  const headTurn = M.turn * 0.9 + (turn2 - M.turn) * 0.35, nod = tilt * 0.35 + (q.hy ?? 0) * 7 * DEG, roll = (q.hx ?? 0) * 7 * DEG;
  const Rh = mm(rotZ(-nod - roll), rotY(-headTurn));
  const head3 = add(neck, mv(Rh, [0.15, M.headUp, 0]));
  const pick = (s, target) => {
    const base = add(chest, mv(Rc, [0, M.shoulderUp, s * M.shoulderOut])), to = sub(target, base), d = len(to);
    return add(base, mul(unit(to), Math.min(1.8, Math.max(0, d - 11) * 0.35)));
  };
  const nearT = [q.fx, -q.fy, nearZ];
  const farT = two ? [q.fx + axis2[0] * W3.two, -q.fy + axis2[1] * W3.two, nearZ + axis2[2] * W3.two] : [q.bx, -q.by, q.bz ?? (q.armsFront ? 5.5 : -4.5)];
  const sN = pick(1, nearT), sF = pick(-1, farT);
  const pole = (s, T, shoulder, hold) => {
    const up = clamp01((T[1] - shoulder[1] + 2) / 10);
    const base = [-0.55 + up * 1.1, -1 + up * 0.9, s * (0.45 + up * 0.5)];
    if (!hold) return base;
    const u = unit(sub(T, shoulder));
    let best = base, score = Infinity;
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * Math.PI * 2, x = unit(cross(u, [0.3, 1, 0.2])), y = cross(u, x), v = add(mul(x, Math.cos(a)), mul(y, Math.sin(a)));
      const A2 = ik(shoulder, T, M.upper, M.fore, v), f = unit(sub(A2.end, A2.joint));
      const cost = Math.abs(dot(f, hold)) * 0.7 + (1 - dot(unit(base), v)) * 0.55;
      if (cost < score) {
        score = cost;
        best = v;
      }
    }
    return best;
  };
  const holdN = W3 ? W3.across ? side : axis2 : null, holdF = two ? W3.across ? side : axis2 : OW ? [Math.cos(q.sb ?? Math.PI), -Math.sin(q.sb ?? Math.PI), 0] : null;
  const armN = ik(sN, nearT, M.upper, M.fore, pole(1, nearT, sN, holdN)), armF = ik(sF, farT, M.upper, M.fore, pole(-1, farT, sF, holdF));
  const kneePole = (s) => mv(Rp, [1, 0, s * 0.35]);
  const hipN = hipAt(1), hipF = hipAt(-1);
  const legN = ik(hipN, ankleN, M.thigh, M.shin, kneePole(1)), legF = ik(hipF, ankleF, M.thigh, M.shin, kneePole(-1));
  const footDir = (s) => {
    const t = hipTurn * 0.6 + s * 8 * DEG;
    return [Math.cos(t), 0, Math.sin(t)];
  };
  const B3 = {
    pelvis: frame(pelvis, Rp),
    waist: frame(waist, mm(rotZ(-tilt * 0.6), rotY(-(turn2 + hipTurn) / 2))),
    chest: frame(chest, Rc),
    head: frame(head3, Rh),
    neck: frame(neck, Rh),
    upperN: boneFrame(sN, armN.joint, armN.v),
    foreN: boneFrame(armN.joint, armN.end, armN.v),
    upperF: boneFrame(sF, armF.joint, armF.v),
    foreF: boneFrame(armF.joint, armF.end, armF.v),
    thighN: boneFrame(hipN, legN.joint, legN.v),
    shinN: boneFrame(legN.joint, legN.end, legN.v),
    thighF: boneFrame(hipF, legF.joint, legF.v),
    shinF: boneFrame(legF.joint, legF.end, legF.v)
  };
  B3.footN = frame(legN.end, mm(rotY(-Math.atan2(footDir(1)[2], footDir(1)[0])), rotZ(q.toeF ? -55 * DEG : 0)));
  B3.footF = frame(legF.end, mm(rotY(-Math.atan2(footDir(-1)[2], footDir(-1)[0])), rotZ(q.toeB ? -55 * DEG : 0)));
  return { B: B3, W: W3, OW, q, axis: axis2, side, armN, armF, legN, legF, sN, sF, hipN, hipF, turn: turn2 };
}
var BW = 300;
var BH = 240;
var OX = 150;
var OY = 180;
var Zb = new Float32Array(BW * BH);
var Tone = new Float32Array(BW * BH);
var Part = new Int8Array(BW * BH);
var Mat = new Int8Array(BW * BH);
var Fr = new Int8Array(BW * BH);
var LX = new Float32Array(BW * BH);
var LY = new Float32Array(BW * BH);
var Col = new Uint32Array(BW * BH);
var touched = [];
var LIGHT = unit([-0.55, 0.72, 0.5]);
var curFrameIndex = 0;
var onlyPart = 0;
function plot(i, z, tone2, part, mat, wx, wy, color) {
  if (onlyPart && part !== onlyPart) return;
  if (Part[i] === 0) touched.push(i);
  else if (z <= Zb[i]) return;
  Zb[i] = z;
  Tone[i] = tone2;
  Part[i] = part;
  Mat[i] = mat;
  Fr[i] = curFrameIndex;
  LX[i] = wx;
  LY[i] = wy;
  Col[i] = color;
}
var PART = { pelvis: 1, waist: 2, chest: 3, neck: 4, head: 5, face: 6, upperN: 7, elbowN: 8, foreN: 9, handN: 10, upperF: 11, elbowF: 12, foreF: 13, handF: 14, thighN: 15, kneeN: 16, shinN: 17, footN: 18, thighF: 19, kneeF: 20, shinF: 21, footF: 22, weapon: 23, offWeapon: 24 };
var STEEL = Object.fromEntries(Object.entries({ hi: "#ffffff", a: "#e8edf6", b: "#a4afc6", d: "#68748f", gold: "#ffd84a", goldD: "#b8862a", grip: "#7a3a2a", gripD: "#4a2018", wood: "#8a5a32", woodD: "#5a3820", dark: "#3a3448", darkD: "#262033", olive: "#58663f", oliveA: "#7d8c58", oliveD: "#3a4529" }).map(([k, v]) => [k, hex(v) >>> 0]));
function blade(T, from, length, w) {
  for (let i = from; i <= from + length + 0.01; i += 0.4) {
    const r = i - from, wd = r > length - 5 ? Math.max(0, (length - r) / 5 * w) : w;
    for (let k = -wd; k <= wd + 0.01; k += 0.4) T(i, k, k < -w * 0.4 ? STEEL.hi : k > w * 0.4 ? STEEL.d : STEEL.a);
  }
}
var haft = (T, from, to, a, d, r = 0.8) => {
  for (let i = from; i <= to; i += 0.4) for (let k = -r; k <= r + 0.01; k += 0.4) T(i, k, k > 0.1 ? d : a);
};
var WEAPONS = {
  // the fist is at i = 0; `two` is where the other hand goes; `across`: the handle lies across the weapon's length
  sword: { two: -4.4, draw(T, q) {
    const end = q.two ? -6.5 : -2.6;
    haft(T, end, 2.2, STEEL.grip, STEEL.gripD);
    for (let k = -1.4; k <= 1.4; k += 0.4) T(end - 0.4, k, STEEL.gold);
    for (let k = -4.6; k <= 4.6; k += 0.4) T(2.6, k, Math.abs(k) > 3.8 ? STEEL.goldD : STEEL.gold), T(3, k, STEEL.goldD);
    blade(T, 3.2, 25, 2.2);
  } },
  greatsword: { two: -4.8, draw(T) {
    haft(T, -7.2, 2.2, STEEL.grip, STEEL.gripD);
    for (let k = -1.8; k <= 1.8; k += 0.4) T(-7.6, k, STEEL.gold);
    for (let k = -6.6; k <= 6.6; k += 0.4) T(2.6, k, Math.abs(k) > 5.6 ? STEEL.goldD : STEEL.gold), T(3, k, STEEL.goldD);
    blade(T, 3.2, 31, 3);
    for (let i = 4; i <= 28; i += 0.4) T(i, 0, STEEL.b);
  } },
  dagger: { draw(T) {
    haft(T, -2.4, 1.8, STEEL.grip, STEEL.gripD);
    for (let k = -2.6; k <= 2.6; k += 0.4) T(2.2, k, STEEL.goldD);
    blade(T, 2.6, 10, 1.3);
  } },
  spear: { two: -12, draw(T) {
    haft(T, -18, 36, STEEL.wood, STEEL.woodD, 0.5);
    blade(T, 36, 11, 2);
    for (let k = -2.4; k <= 2.4; k += 0.4) T(36, k, STEEL.goldD);
  } },
  hammer: { two: -7, draw(T) {
    for (const lift of [-0.8, 0, 0.8]) for (let i = -10; i <= 18; i += 0.4) for (let k = -0.8; k <= 0.81; k += 0.4) T(i, k, k > 0.1 ? STEEL.woodD : STEEL.wood, lift);
    for (let i = 18; i <= 28; i += 0.4) for (let k = -9; k <= 9; k += 0.4) {
      const face = Math.abs(k) > 7.4 ? k < 0 ? STEEL.a : STEEL.d : i < 20 ? STEEL.hi : i > 26.4 ? STEEL.d : Math.abs(k) < 2 ? STEEL.gold : STEEL.b;
      T(i, k, face, 4.5);
      T(i, k, face, -4.5);
      if (i < 18.4 || i > 27.6 || Math.abs(k) > 8.6) for (let l = -4; l <= 4; l += 0.4) T(i, k, k < 0 ? STEEL.a : i > 27.6 ? STEEL.d : STEEL.b, l);
    }
  } },
  scythe: { two: -11, draw(T) {
    haft(T, -16, 31, STEEL.dark, STEEL.darkD, 0.5);
    for (let j = 0; j <= 28; j += 0.4) {
      const u = j / 28, w = 3.2 * (1 - u) + 0.3, b = 31.5 - u * u * 12;
      for (let k = -w; k <= w; k += 0.4) T(b + k, j + 0.8, k > w * 0.3 ? STEEL.hi : k < -w * 0.4 ? STEEL.d : STEEL.b);
    }
  } },
  claw: { draw(T) {
    for (const q0 of [-2.4, 0, 2.4])
      for (let i = 2; i <= 9.5; i += 0.4) {
        const u = (i - 2) / 7.5, k = q0 + u * u * 1.8;
        T(i, k, u > 0.55 ? STEEL.hi : STEEL.a);
        if (u < 0.6) T(i, k + 0.8, STEEL.d);
      }
  } },
  bow: { across: true, draw(T, q, off) {
    for (let u = -1; u <= 1.001; u += 0.025) {
      const k = u * 17, i = 6 * (1 - u * u) - 1;
      T(i, k, Math.abs(u) > 0.85 ? STEEL.goldD : STEEL.wood);
      T(i + 0.8, k, STEEL.woodD);
    }
    const tipA = T.at(-1, -17), tipB = T.at(-1, 17), mid = q.pull ? off : T.at(-1, 0);
    const line = (A2, B3, c) => {
      const n = Math.max(2, Math.ceil(len(sub(B3, A2)) / 0.4)), Z = STEEL.a;
      for (let k = 0; k <= n; k++) {
        const P2 = add(A2, mul(sub(B3, A2), k / n)), wx = Math.round(P2[0]), wy = Math.round(P2[1]), idx = (OY - wy) * BW + (OX + wx);
        curFrameIndex = -1;
        plot(idx, P2[2] + 0.05, 2, PART.weapon, 2, wx, wy, c ?? Z);
      }
    };
    line(tipA, mid);
    line(tipB, mid);
    if (q.nocked) {
      const nock = mid, tip = T.at(13, 0);
      line(nock, tip, STEEL.wood);
      for (let i = 9; i <= 13; i += 0.4) for (let k = -(13 - i) * 0.45; k <= (13 - i) * 0.45; k += 0.4) T(i, k, STEEL.hi);
    }
  } },
  pistol: { across: true, draw(T) {
    for (let i = -1; i <= 9.5; i += 0.4) for (let k = -4.2; k <= -2.4; k += 0.4) T(i, k, k < -3.6 ? STEEL.a : k > -2.9 ? STEEL.d : STEEL.b);
    for (let i = -1.2; i <= 1.2; i += 0.4) for (let k = -2.4; k <= 2.4; k += 0.4) T(i, k, STEEL.gripD);
    T(9, -4.6, STEEL.hi);
  } },
  launcher: { two: -9, draw(T) {
    for (let i = -14; i <= 22; i += 0.4) for (let k = -6; k <= -1; k += 0.4) T(i, k, k < -4.8 ? STEEL.oliveA : k > -2.2 ? STEEL.oliveD : Math.abs(i - 3) < 1.4 ? STEEL.gold : STEEL.olive);
    for (let k = -6.8; k <= -0.2; k += 0.4) T(22.4, k, STEEL.b), T(-14.4, k, STEEL.d);
  } },
  handle: { draw(T) {
    haft(T, -2.6, 6, STEEL.grip, STEEL.gripD);
    for (let k = -1.6; k <= 1.6; k += 0.4) T(-3, k, STEEL.gold), T(6.4, k, STEEL.gold);
  } }
};
var REST_FRAMES = null;
REST_FRAMES = solve({}).B;

// vendor/pixelfx/src/core/act.js
var TW = 38;
var TH = 52;
var TP = Object.fromEntries(Object.entries({ ink: "#0b0a1a", wood: "#724c2e", woodL: "#a0703a", woodD: "#4e331f", straw: "#d2aa55", strawL: "#f0d98a", burlapD: "#86643a", burlap: "#b38b57", burlapL: "#c9a26c", red: "#9a2f3c", redL: "#c4434f", white: "#ffffff" }).map(([k, v]) => [k, hex(v)]));
var DUST = ["#efe7dc", "#c9bfb8", "#8f8693", "#5a5468"].map(hex);
var DUMMY = new Uint32Array(TW * TH);
(function buildDummy() {
  const px = (x, y, c) => {
    if (x >= 0 && y >= 0 && x < TW && y < TH) DUMMY[y * TW + x] = c;
  };
  const R = (x, y, w, h, c) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  };
  R(15, 38, 8, 14, TP.ink);
  R(16, 34, 6, 18, TP.wood);
  R(16, 34, 2, 18, TP.woodL);
  R(20, 34, 2, 18, TP.woodD);
  R(1, 18, 36, 1, TP.ink);
  R(1, 23, 36, 1, TP.ink);
  R(1, 19, 36, 4, TP.wood);
  R(1, 19, 36, 1, TP.woodL);
  R(1, 22, 36, 1, TP.woodD);
  for (const [bx, s] of [[0, -1], [33, 1]]) {
    R(bx, 17, 5, 8, TP.straw);
    for (const [dx, dy, c] of [[2, 16, TP.straw], [3, 15, TP.strawL], [1, 17, TP.strawL], [2, 25, TP.straw], [1, 26, TP.strawL], [3, 25, TP.burlapD], [2, 19, TP.strawL], [3, 21, TP.strawL], [1, 22, TP.burlapD], [2, 23, TP.strawL]]) px(bx + dx, dy, c);
    px(s < 0 ? bx - 1 : bx + 5, 19, TP.straw);
    px(s < 0 ? bx - 1 : bx + 5, 22, TP.strawL);
  }
  const sack = (x, y, w, h) => {
    R(x + 1, y, w - 2, 1, TP.ink);
    R(x + 1, y + h - 1, w - 2, 1, TP.ink);
    R(x, y + 1, 1, h - 2, TP.ink);
    R(x + w - 1, y + 1, 1, h - 2, TP.ink);
    R(x + 1, y + 1, w - 2, h - 2, TP.burlap);
    R(x + w - 4, y + 1, 3, h - 2, TP.burlapD);
    R(x + 1, y + h - 3, w - 2, 2, TP.burlapD);
    R(x + 1, y + 1, 1, h - 4, TP.burlapL);
    R(x + 1, y + 1, w - 6, 1, TP.burlapL);
    for (let j = y + 2; j < y + h - 2; j += 3) for (let i = x + 3 + j % 2; i < x + w - 4; i += 4) px(i, j, TP.burlapD);
  };
  sack(9, 17, 20, 24);
  for (let y = 19; y < 36; y++) for (let x = 11; x < 27; x++) {
    const d = Math.hypot(x - 18.5, y - 27);
    if (d > 4 && d < 5.4 || d < 1.9) px(x, y, x + y < 45 ? TP.redL : TP.red);
  }
  for (let x = 10; x < 28; x++) {
    px(x, 36, x & 1 ? TP.woodL : TP.straw);
    px(x, 37, x & 1 ? TP.woodD : TP.wood);
  }
  for (const [x, y, c] of [[11, 41, TP.straw], [12, 42, TP.strawL], [14, 41, TP.strawL], [15, 42, TP.straw], [23, 41, TP.straw], [24, 42, TP.strawL], [26, 41, TP.straw], [13, 43, TP.straw], [25, 43, TP.straw]]) px(x, y, c);
  sack(10, 1, 18, 16);
  for (const ex of [14, 23]) for (let d = -2; d <= 2; d++) {
    px(ex + d, 7 + d, TP.ink);
    px(ex - d, 7 + d, TP.ink);
  }
  for (let x = 14; x < 24; x++) px(x, 12, x & 1 ? TP.ink : TP.burlapD);
  for (const x of [15, 18, 21]) {
    px(x, 11, TP.ink);
    px(x, 13, TP.ink);
  }
  for (let x = 12; x < 26; x++) {
    px(x, 16, x & 1 ? TP.woodL : TP.straw);
    px(x, 17, x & 1 ? TP.wood : TP.woodD);
  }
  for (const [x, y, c] of [[13, 0, TP.straw], [15, 0, TP.strawL], [18, 0, TP.straw], [21, 0, TP.strawL], [24, 0, TP.straw], [9, 4, TP.straw], [28, 6, TP.straw], [8, 7, TP.strawL], [29, 3, TP.strawL]]) px(x, y, c);
})();
var SKINS = { flash: [TP.white, 1], char: [hex("#1a0c0e"), 0.72], ice: [hex("#a8e8ff"), 0.72], shadow: [hex("#3a1a70"), 0.5], holy: [hex("#fff4c0"), 0.5], red: [hex("#ff2040"), 0.45], shock: [hex("#8fd6ff"), 0.6], poison: [hex("#58c43a"), 0.5] };
var STRAW = [TP.strawL, TP.straw, TP.straw, TP.burlapD, TP.burlapD];
var REST_MASK = new Uint8Array(24 * 38);
var REST_PX = new Uint32Array(24 * 38);
HERO2.forEach((row, r) => [...row].forEach((ch, c) => {
  if (ch !== ".") {
    REST_MASK[r * 24 + c] = 1;
    REST_PX[r * 24 + c] = hex(DUMMY_PAL[ch]);
  }
}));
var NEAREST = new Int16Array(24 * 38).fill(-1);
for (let r = 0; r < 38; r++)
  for (let c = 0; c < 24; c++) {
    let best = -1, bd = 1e9;
    for (let y = Math.max(0, r - 7); y < Math.min(38, r + 8); y++)
      for (let x = Math.max(0, c - 7); x < Math.min(24, c + 8); x++) {
        const d = (x - c) * (x - c) + (y - r) * (y - r);
        if (REST_MASK[y * 24 + x] && d < bd) {
          bd = d;
          best = y * 24 + x;
        }
      }
    NEAREST[r * 24 + c] = best;
  }

// vendor/pixelfx/src/core/poses.js
var READY = { crouch: 3, fx: 11, fy: -21, bx: 9, by: -21, ffx: 7, fbx: -7 };

// src/classes.js
var withoutOffset = (pose3) => ({ ...pose3, x: 0 });
var KNIGHT_GUARD = { ...READY, weapon: "sword", fx: 12, fy: -21, sa: -0.85 };
var KNIGHT_WIND = { ...KNIGHT_GUARD, crouch: 4, lean: -4, fx: -7, fy: -35, sa: -2.65, bx: 9, by: -25, armsFront: true, ffx: 9, fbx: -8 };
var KNIGHT_CUT = { ...KNIGHT_GUARD, crouch: 2, lean: 3, fx: 16, fy: -37, sa: -1.45, bx: -7, by: -24, ffx: 11, fbx: -10 };
var KNIGHT_DOWN = { ...KNIGHT_GUARD, crouch: 5, lean: 5, fx: 20, fy: -21, sa: 0.62, bx: -9, by: -24, ffx: 13, fbx: -10, toeB: true };
var ARCHER_REST = { ...READY, weapon: "bow", sa: -0.4, fx: 12, fy: -20, bx: 6, by: -17 };
var ARCHER_AIM = { ...ARCHER_REST, crouch: 3, lean: 1, fx: 18, fy: -28, sa: 0, bx: 10, by: -27, nocked: true, ffx: 11, fbx: -9 };
var ARCHER_DRAWN = { ...ARCHER_AIM, crouch: 4, lean: -2, fx: 18, bx: -3, by: -29, pull: true };
var ARCHER_LOOSED = { ...ARCHER_AIM, crouch: 3, lean: 2, fx: 19, fy: -28, bx: -9, by: -32, nocked: false, pull: false };
var MAGE_READY = { ...READY, fx: 13, fy: -23, bx: 8, by: -19 };
var MAGE_HOLD = { ...READY, crouch: 4, lean: 2, fx: 18, fy: -22, bx: 11, by: -17, ffx: 10, fbx: -8 };
var MAGE_THROWN = { ...READY, crouch: 4, lean: 6, fx: 19, fy: -22, bx: -6, by: -24, ffx: 13, fbx: -10, toeB: true };
var MAGE_RAISE = { ...READY, crouch: 1, lean: -4, fx: 3, fy: -42, bx: 10, by: -41 };
var MAGE_SLAM = { ...READY, crouch: 6, lean: 6, fx: 18, fy: -18, bx: 14, by: -16, ffx: 10, fbx: -9 };
var DRUID_READY = { ...READY, fx: 9, fy: -21, bx: 4, by: -17 };
var DRUID_WIND = { ...DRUID_READY, lean: -3, fx: 2, fy: -30, sa: -2 };
var DRUID_LASH = { ...DRUID_READY, lean: 5, crouch: 3, fx: 20, fy: -22, sa: -0.2, ffx: 10, fbx: -9 };
var DRUID_RAISE = { ...DRUID_READY, fx: 6, fy: -38, sa: -1.5, bx: 4, by: -36 };
var ASSASSIN_READY = { ...READY, weapon: "dagger", crouch: 2, fx: 12, fy: -19, sa: -0.5, bx: 8, by: -17 };
var ASSASSIN_WIND = { ...ASSASSIN_READY, crouch: 4, lean: -3, fx: 4, fy: -27, sa: -1.9, ffx: 7, fbx: -7 };
var ASSASSIN_STAB = { ...ASSASSIN_READY, crouch: 4, lean: 6, fx: 21, fy: -22, sa: 0.1, bx: -5, by: -21, ffx: 12, fbx: -10, toeB: true };
var ASSASSIN_CROUCH = { ...ASSASSIN_READY, crouch: 8, lean: 4, fx: 8, fy: -14, sa: -0.3, ffx: 7, fbx: -7 };
var NECRO_READY = { ...READY, weapon: "scythe", fx: 10, fy: -25, sa: -1.25, bx: 6, by: -19 };
var NECRO_RAISE = { ...NECRO_READY, lean: -4, fx: 5, fy: -40, sa: -1.7, bx: 9, by: -38 };
var NECRO_SWING = { ...NECRO_READY, crouch: 4, lean: 5, fx: 20, fy: -22, sa: 0.25, bx: -6, by: -22, ffx: 11, fbx: -9 };
var NECRO_CAST = { ...NECRO_READY, crouch: 3, lean: 2, fx: 14, fy: -30, sa: -1, bx: 14, by: -26 };
var twoStep = (first, second, split) => (progress) => withoutOffset(progress < split ? first : second);
var threeStep = (first, second, third, splitA, splitB) => (progress) => withoutOffset(progress < splitA ? first : progress < splitB ? second : third);
function clampTarget(fighter, aim, range) {
  const deltaX = aim.x - fighter.x, deltaY = aim.y - fighter.y;
  const distance = Math.hypot(deltaX, deltaY);
  if (distance <= range) return { x: aim.x, y: aim.y };
  return { x: fighter.x + deltaX / distance * range, y: fighter.y + deltaY / distance * range };
}
var faceRightOnScreen = (aim) => Math.cos(aim.screenAngle) >= 0;
var SHADOW_BLINK = ["#0c0814", "#2c2246", "#4e3e72", "#8a7aa8", "#c8b8e8", "#ffffff"];
var CLASSES = {
  mage: {
    id: "mage",
    ratings: { damage: 5, range: 4, defense: 1, mobility: 3, difficulty: 3 },
    accessory: "staff",
    cape: { ramp: ["#7a2a4a", "#5a1a3a", "#3e1230", "#2a0a22"], trim: "#e8b04a", trimRows: 1, length: 9, flare: 3 },
    name: "Maga do Fogo",
    role: "Dano \xE0 dist\xE2ncia",
    maximumHealth: 190,
    speed: 64,
    castingSpeed: 0.72,
    // velocidade enquanto ataca (1 = normal)
    preferredRange: 150,
    palette: {
      main: ["#ff9a6b", "#e0453a", "#a52a3a", "#6b1d36"],
      trim: ["#e8b04a", "#a8702a", "#6a4020"],
      seam: "#3a1428",
      gem: "#ffe066"
    },
    headwear: {
      sink: 3,
      palette: { k: "#1a0c14", a: "#a52a3a", b: "#e0453a", c: "#ffd84a" },
      rows: [
        "......k....",
        ".....kbk...",
        "....kbak...",
        "....kbak...",
        "...kbaaak..",
        "...kbaaak..",
        "..kbaccaak.",
        "kkbaaaaaakk",
        "kaaaaaaaaak",
        ".kkkkkkkkk."
      ]
    },
    poses: {
      ready: withoutOffset(MAGE_READY),
      attack: twoStep(MAGE_HOLD, MAGE_THROWN, 0.4),
      cast: twoStep(MAGE_RAISE, MAGE_SLAM, 0.55)
    },
    abilities: [
      {
        id: "fireball",
        name: "Bola de Fogo",
        slot: "basic",
        cooldown: 0.55,
        actionTime: 0.3,
        pose: "attack",
        description: "Lan\xE7a uma bola de fogo.",
        botRange: 230,
        cast(match, fighter, aim) {
          match.spawnProjectile(fighter, aim, {
            effect: "fireball",
            effectOptions: { radius: 4 },
            speed: 240,
            range: 280,
            damage: 19,
            hitRadius: 10,
            impact: (x, y) => match.effects.spawn("smallExplosion", { worldX: x, worldY: y, height: 8, stopAfter: 0.55 })
          });
        }
      },
      {
        id: "fireRing",
        name: "Anel de Fogo",
        slot: "first",
        cooldown: 7,
        actionTime: 0.5,
        pose: "cast",
        description: "Explode um anel de chamas em volta de voc\xEA.",
        botRange: 55,
        cast(match, fighter) {
          match.effects.spawn("fireRing", { worldX: fighter.x, worldY: fighter.y });
          match.schedule(0.35, () => match.damageArea(fighter.x, fighter.y, 62, 24, fighter, { knockback: 26 }));
        }
      },
      {
        id: "flamePillar",
        name: "Pilar de Chamas",
        slot: "second",
        cooldown: 8,
        actionTime: 0.45,
        pose: "cast",
        description: "Ergue uma coluna de fogo no ponto mirado.",
        botRange: 200,
        cast(match, fighter, aim) {
          const target = clampTarget(fighter, aim, 210);
          match.telegraph(target.x, target.y, 26, 0.55, "#ff8a2a");
          match.effects.spawn("flamePillar", { worldX: target.x, worldY: target.y, stopAfter: 1.9 });
          match.schedule(0.55, () => match.damageArea(target.x, target.y, 26, 32, fighter));
        }
      },
      {
        id: "meteor",
        name: "Meteoro",
        slot: "special",
        cooldown: 18,
        actionTime: 0.7,
        pose: "cast",
        description: "Chama um meteoro do c\xE9u. Muito dano em \xE1rea.",
        botRange: 220,
        cast(match, fighter, aim) {
          const target = clampTarget(fighter, aim, 240);
          match.telegraph(target.x, target.y, 44, 0.62, "#ff5a2a");
          match.effects.spawn("meteor", { worldX: target.x, worldY: target.y, stopAfter: 2.6 });
          match.schedule(0.62, () => {
            match.damageArea(target.x, target.y, 44, 46, fighter, { knockback: 40 });
            match.shakeCamera(5, 0.35);
          });
        }
      },
      {
        id: "fireStorm",
        name: "Tempestade de Fogo",
        slot: "ultimate",
        cooldown: 0,
        actionTime: 0.8,
        pose: "cast",
        description: "Suprema: seis meteoros caem na \xE1rea e um tornado de fogo queima no centro.",
        botRange: 220,
        cast(match, fighter, aim) {
          const target = clampTarget(fighter, aim, 230);
          match.effects.spawn("fireTornado", { worldX: target.x, worldY: target.y, stopAfter: 3.4 });
          for (let tick = 1; tick <= 8; tick++) match.schedule(tick * 0.4, () => match.damageArea(target.x, target.y, 30, 7, fighter, { knockback: -8 }));
          for (let index = 0; index < 6; index++) {
            const angle = index * 2.4 + Math.random() * 0.6, distance = 25 + Math.random() * 55;
            const point = { x: target.x + Math.cos(angle) * distance, y: target.y + Math.sin(angle) * distance };
            match.schedule(index * 0.28, () => {
              match.telegraph(point.x, point.y, 36, 0.62, "#ff5a2a");
              match.effects.spawn("meteor", { worldX: point.x, worldY: point.y, stopAfter: 2.2 });
              match.schedule(0.62, () => {
                match.damageArea(point.x, point.y, 36, 28, fighter, { knockback: 30 });
                match.shakeCamera(5, 0.25);
              });
            });
          }
        }
      }
    ]
  },
  knight: {
    id: "knight",
    ratings: { damage: 3, range: 1, defense: 5, mobility: 3, difficulty: 1 },
    accessory: "shield",
    cape: { ramp: ["#e0453a", "#b02a30", "#7a1a26", "#4a1020"], trim: "#e8c060", trimRows: 1, length: 6, flare: 3 },
    name: "Cavaleiro",
    role: "Resistente, corpo a corpo",
    maximumHealth: 305,
    speed: 66,
    castingSpeed: 0.95,
    // velocidade enquanto ataca (1 = normal)
    preferredRange: 20,
    palette: {
      main: ["#eef3ff", "#b4c3e0", "#7486b0", "#46507a"],
      trim: ["#e8c060", "#b8862a", "#7a5420"],
      seam: "#2a2f48",
      gem: "#4ad0ff"
    },
    headwear: {
      sink: 4,
      palette: { k: "#1a0c14", r: "#e0453a", d: "#8a1f2f" },
      rows: [
        "..kk.",
        ".krrk",
        "krrdk",
        "krdk.",
        "kdk.."
      ]
    },
    poses: {
      ready: withoutOffset(KNIGHT_GUARD),
      attack: threeStep(KNIGHT_WIND, KNIGHT_CUT, KNIGHT_DOWN, 0.3, 0.5),
      dash: () => withoutOffset({ ...KNIGHT_GUARD, lean: 7, crouch: 3, fx: 18, fy: -24, sa: -0.1, ffx: 10, fbx: -10 }),
      shield: () => withoutOffset({ ...KNIGHT_GUARD, fx: 6, fy: -30, sa: -1.4, bx: 10, by: -30 }),
      slam: twoStep({ ...KNIGHT_GUARD, fx: 2, fy: -44, sa: -1.9, bx: 4, by: -42 }, { ...KNIGHT_GUARD, crouch: 7, lean: 6, fx: 18, fy: -12, sa: 0.9, bx: 12, by: -14 }, 0.5)
    },
    abilities: [
      {
        id: "swordSlash",
        name: "Golpe de Espada",
        slot: "basic",
        cooldown: 0.6,
        actionTime: 0.32,
        pose: "attack",
        description: "Corta tudo \xE0 sua frente.",
        botRange: 34,
        cast(match, fighter, aim) {
          match.effects.spawn("swordSlash", { follow: fighter, flip: !faceRightOnScreen(aim), stopAfter: 0.6 });
          match.schedule(0.1, () => match.damageCone(fighter, aim, 40, 1.9, 20, { knockback: 14, impactEffect: "hitSpark" }));
        }
      },
      {
        id: "charge",
        name: "Investida",
        slot: "first",
        cooldown: 5,
        actionTime: 0.28,
        pose: "dash",
        description: "Avan\xE7a e atordoa quem estiver no caminho.",
        botRange: 110,
        botMinimumRange: 35,
        cast(match, fighter, aim) {
          match.startDash(fighter, aim, 120, 0.28, { damage: 18, stun: 0.7, impactEffect: "bluntHit" });
        }
      },
      {
        id: "divineShield",
        name: "Escudo Divino",
        slot: "second",
        cooldown: 11,
        actionTime: 0.3,
        pose: "shield",
        description: "Por 3 segundos, recebe s\xF3 30% do dano.",
        botRange: 160,
        botWhenHurt: 0.9,
        cast(match, fighter) {
          fighter.shieldUntil = match.time + 3;
          match.effects.spawn("divineShield", { follow: fighter, stopAfter: 3 });
        }
      },
      {
        id: "groundSlam",
        name: "Golpe na Terra",
        slot: "special",
        cooldown: 15,
        actionTime: 0.55,
        pose: "slam",
        description: "Racha o ch\xE3o: dano em \xE1rea e atordoamento.",
        botRange: 60,
        cast(match, fighter) {
          match.schedule(0.28, () => {
            match.effects.spawn("groundSlam", { worldX: fighter.x, worldY: fighter.y, stopAfter: 2 });
            match.damageArea(fighter.x, fighter.y, 72, 28, fighter, { stun: 0.9, knockback: 30 });
            match.shakeCamera(4, 0.3);
          });
        }
      },
      {
        id: "holyJudgment",
        name: "Ju\xEDzo Sagrado",
        slot: "ultimate",
        cooldown: 0,
        actionTime: 0.7,
        pose: "slam",
        description: "Suprema: a luz divina cai em todos os inimigos por perto; voc\xEA fica protegido e se cura.",
        botRange: 140,
        cast(match, fighter) {
          match.effects.spawn("sunburst", { follow: fighter, height: 22, stopAfter: 2.4 });
          fighter.shieldUntil = match.time + 2.5;
          match.healFighter(fighter, 35);
          for (const target of match.enemiesInRadius(fighter.x, fighter.y, 150, fighter)) {
            const point = { x: target.x, y: target.y };
            match.telegraph(point.x, point.y, 30, 0.57, "#fff0a0");
            match.effects.spawn("smite", { worldX: point.x, worldY: point.y, stopAfter: 2 });
            match.schedule(0.57, () => {
              match.damageArea(point.x, point.y, 32, 36, fighter, { stun: 0.9 });
              match.shakeCamera(4, 0.2);
            });
          }
        }
      }
    ]
  },
  archer: {
    id: "archer",
    ratings: { damage: 3, range: 5, defense: 2, mobility: 5, difficulty: 2 },
    accessory: "quiver",
    cape: { ramp: ["#4a7a3c", "#355e30", "#244424", "#16301a"], length: 5, flare: 2 },
    name: "Arqueira",
    role: "R\xE1pida, longo alcance",
    maximumHealth: 195,
    speed: 74,
    castingSpeed: 0.8,
    // velocidade enquanto ataca (1 = normal)
    preferredRange: 190,
    palette: {
      main: ["#c8f08a", "#7cc456", "#4a8a3c", "#2d5532"],
      trim: ["#c79a62", "#8f6640", "#5a3d28"],
      seam: "#1f3324",
      gem: "#ffe066"
    },
    headwear: {
      sink: 5,
      palette: { k: "#10200f", g: "#4a8a3c", l: "#7cc456", f: "#ffffff" },
      rows: [
        "......kf",
        "..kkkkfk",
        ".klllgk.",
        "kllgggk.",
        "kgggggk."
      ]
    },
    poses: {
      ready: withoutOffset(ARCHER_REST),
      attack: twoStep(ARCHER_DRAWN, ARCHER_LOOSED, 0.55),
      leap: () => withoutOffset({ ...ARCHER_REST, crouch: 7, lean: -6, ffx: 6, fbx: -6 }),
      cast: twoStep({ ...ARCHER_REST, fx: 8, fy: -42, sa: -1.4, bx: 2, by: -36 }, { ...ARCHER_REST, crouch: 4, fx: 16, fy: -30, sa: -0.6 }, 0.6)
    },
    abilities: [
      {
        id: "arrow",
        name: "Flecha",
        slot: "basic",
        cooldown: 0.42,
        actionTime: 0.26,
        pose: "attack",
        description: "Dispara uma flecha r\xE1pida.",
        botRange: 280,
        cast(match, fighter, aim) {
          match.spawnProjectile(fighter, aim, { effect: "arrow", speed: 330, range: 330, damage: 12, hitRadius: 8, impactEffect: "hitSpark" });
        }
      },
      {
        id: "piercingArrow",
        name: "Flecha Perfurante",
        slot: "first",
        cooldown: 5,
        actionTime: 0.4,
        pose: "attack",
        description: "Uma flecha dourada que atravessa todos no caminho.",
        botRange: 300,
        cast(match, fighter, aim) {
          match.spawnProjectile(fighter, aim, {
            effect: "arrow",
            effectOptions: { palette: ["#3a2a10", "#8a5a1a", "#e8b84a", "#ffe066", "#ffffff"] },
            speed: 400,
            range: 380,
            damage: 24,
            hitRadius: 10,
            pierce: true,
            impactEffect: "zapHit"
          });
        }
      },
      {
        id: "arcaneLeap",
        name: "Salto Arcano",
        slot: "second",
        cooldown: 6,
        actionTime: 0.15,
        pose: "leap",
        description: "Teleporta para tr\xE1s, para longe do perigo.",
        botRange: 60,
        cast(match, fighter, aim) {
          match.effects.spawn("blinkOut", { worldX: fighter.x, worldY: fighter.y });
          const backX = fighter.x - aim.directionX * 90, backY = fighter.y - aim.directionY * 90;
          match.teleport(fighter, backX, backY);
          match.effects.spawn("blinkIn", { worldX: fighter.x, worldY: fighter.y });
        }
      },
      {
        id: "lightning",
        name: "Chamado do Raio",
        slot: "special",
        cooldown: 14,
        actionTime: 0.6,
        pose: "cast",
        description: "Um raio cai no ponto mirado e atordoa.",
        botRange: 250,
        cast(match, fighter, aim) {
          const target = clampTarget(fighter, aim, 260);
          match.telegraph(target.x, target.y, 30, 0.76, "#8fd6ff");
          match.effects.spawn("lightningStrike", { worldX: target.x, worldY: target.y, stopAfter: 2.2 });
          match.schedule(0.76, () => {
            match.damageArea(target.x, target.y, 30, 40, fighter, { stun: 0.9 });
            match.shakeCamera(4, 0.25);
          });
        }
      },
      {
        id: "starRain",
        name: "Chuva de Estrelas",
        slot: "ultimate",
        cooldown: 0,
        actionTime: 0.7,
        pose: "cast",
        description: "Suprema: tr\xEAs ondas de estrelas caem no ponto mirado.",
        botRange: 260,
        cast(match, fighter, aim) {
          const target = clampTarget(fighter, aim, 270);
          [[0, -28], [30, 18], [-30, 18]].forEach(([offsetX, offsetY], wave) => {
            const point = { x: target.x + offsetX, y: target.y + offsetY };
            match.schedule(wave * 0.35, () => {
              match.telegraph(point.x, point.y, 44, 0.95, "#d08aff");
              match.effects.spawn("starFall", { worldX: point.x, worldY: point.y });
              match.schedule(0.95, () => {
                match.damageArea(point.x, point.y, 44, 30, fighter, { stun: 0.4 });
                match.shakeCamera(3, 0.2);
              });
            });
          });
        }
      }
    ]
  },
  druid: {
    id: "druid",
    ratings: { damage: 2, range: 3, defense: 3, mobility: 3, difficulty: 3 },
    accessory: "druidStaff",
    cape: { ramp: ["#8a6a3a", "#6e5030", "#523a24", "#3a2818"], trim: "#5a9a48", trimRows: 2, length: 7, flare: 4 },
    name: "Druida",
    role: "Controle e cura",
    maximumHealth: 190,
    speed: 64,
    castingSpeed: 0.8,
    // velocidade enquanto ataca (1 = normal)
    preferredRange: 85,
    palette: {
      main: ["#9be0c2", "#4fae8e", "#2f7468", "#1f4a4a"],
      trim: ["#b07a4a", "#7a5030", "#4a3020"],
      seam: "#173232",
      gem: "#ff7ab8"
    },
    headwear: {
      sink: 4,
      palette: { k: "#1a120c", b: "#c8a070", g: "#4ea044", l: "#86c95a" },
      rows: [
        ".k.k.......k.k.",
        "kbkbk.....kbkbk",
        ".kbbk.....kbbk.",
        "..kbk.....kbk..",
        "..kbbkgggkbbk..",
        "...kkglllgkk...",
        ".....kkkkk....."
      ]
    },
    poses: {
      ready: withoutOffset(DRUID_READY),
      attack: twoStep(DRUID_WIND, DRUID_LASH, 0.35),
      cast: twoStep(DRUID_RAISE, { ...DRUID_RAISE, crouch: 4, lean: 3, fy: -30 }, 0.6)
    },
    abilities: [
      {
        id: "vineWhip",
        name: "Chicote de Vinha",
        slot: "basic",
        cooldown: 0.65,
        actionTime: 0.34,
        pose: "attack",
        description: "Uma vinha espinhosa chicoteia \xE0 frente.",
        botRange: 95,
        cast(match, fighter, aim) {
          match.effects.spawn("vineWhip", { follow: fighter, flip: !faceRightOnScreen(aim), stopAfter: 0.9 });
          match.schedule(0.3, () => match.damageLine(fighter, aim, 105, 16, 14, { impactEffect: "hitSpark" }));
        }
      },
      {
        id: "rootSnare",
        name: "Ra\xEDzes",
        slot: "first",
        cooldown: 8,
        actionTime: 0.4,
        pose: "cast",
        description: "Prende os inimigos no ponto mirado por 2 segundos.",
        botRange: 190,
        cast(match, fighter, aim) {
          const target = clampTarget(fighter, aim, 200);
          match.telegraph(target.x, target.y, 30, 0.6, "#86c95a");
          match.effects.spawn("rootSnare", { worldX: target.x, worldY: target.y });
          match.schedule(0.6, () => match.damageArea(target.x, target.y, 30, 10, fighter, { root: 2 }));
        }
      },
      {
        id: "healingBloom",
        name: "Flor Curativa",
        slot: "second",
        cooldown: 10,
        actionTime: 0.4,
        pose: "cast",
        description: "Uma flor brota e recupera 33 de vida.",
        botRange: 400,
        botWhenHurt: 0.7,
        cast(match, fighter) {
          match.effects.spawn("healingBloom", { follow: fighter });
          for (let tick = 1; tick <= 3; tick++) match.schedule(0.5 * tick, () => match.healFighter(fighter, 11));
        }
      },
      {
        id: "tornado",
        name: "Tornado",
        slot: "special",
        cooldown: 16,
        actionTime: 0.5,
        pose: "cast",
        description: "Um tornado avan\xE7a e arrasta quem toca.",
        botRange: 160,
        cast(match, fighter, aim) {
          match.spawnTornado(fighter, aim);
        }
      },
      {
        id: "earthFury",
        name: "F\xFAria da Terra",
        slot: "ultimate",
        cooldown: 0,
        actionTime: 0.8,
        pose: "cast",
        description: "Suprema: um terremoto prende todos em volta e espinhos de pedra brotam sob os inimigos.",
        botRange: 150,
        cast(match, fighter) {
          match.effects.spawn("quake", { worldX: fighter.x, worldY: fighter.y });
          match.schedule(0.55, () => {
            match.damageArea(fighter.x, fighter.y, 120, 18, fighter, { root: 1.5 });
            match.shakeCamera(6, 0.6);
          });
          const targets = match.enemiesInRadius(fighter.x, fighter.y, 165, fighter).sort((first, second) => Math.hypot(first.x - fighter.x, first.y - fighter.y) - Math.hypot(second.x - fighter.x, second.y - fighter.y)).slice(0, 4);
          targets.forEach((target, index) => {
            const point = { x: target.x, y: target.y };
            match.schedule(0.2 + index * 0.12, () => {
              match.effects.spawn("earthSpike", { worldX: point.x, worldY: point.y });
              match.schedule(0.6, () => match.damageArea(point.x, point.y, 30, 34, fighter, { stun: 0.9, knockback: 20 }));
            });
          });
        }
      }
    ]
  },
  assassin: {
    id: "assassin",
    ratings: { damage: 5, range: 1, defense: 1, mobility: 5, difficulty: 5 },
    accessory: null,
    cape: { ramp: ["#3e2e52", "#2c2040", "#1e152e", "#120c1e"], trim: "#c8c8d8", trimRows: 1, length: 6, flare: 2 },
    name: "Sombra",
    role: "Assassina, golpes surpresa",
    maximumHealth: 230,
    speed: 76,
    castingSpeed: 1,
    // velocidade enquanto ataca (1 = normal)
    preferredRange: 22,
    palette: {
      main: ["#8a7aa8", "#4e3e72", "#2c2246", "#171024"],
      trim: ["#d8d8e8", "#9090a8", "#50506a"],
      seam: "#0c0814",
      gem: "#ff3a6a"
    },
    headwear: {
      sink: 4,
      palette: { k: "#0a0610", a: "#2c2246", b: "#4e3e72", e: "#ff3a6a" },
      rows: [
        "....kk.....",
        "...kbbk....",
        "..kbbaak...",
        ".kbaaaaak..",
        "kbaaaaaaak.",
        "kaaeaaeaak.",
        ".kkkkkkkk.."
      ]
    },
    poses: {
      ready: withoutOffset(ASSASSIN_READY),
      attack: twoStep(ASSASSIN_WIND, ASSASSIN_STAB, 0.4),
      leap: () => withoutOffset(ASSASSIN_CROUCH),
      cast: twoStep(ASSASSIN_CROUCH, ASSASSIN_STAB, 0.5)
    },
    abilities: [
      {
        id: "dagger",
        name: "Punhal",
        slot: "basic",
        cooldown: 0.36,
        actionTime: 0.22,
        pose: "attack",
        description: "Golpes r\xE1pidos de punhal \xE0 frente. Cada acerto devolve um pouco de vida.",
        botRange: 50,
        cast(match, fighter, aim) {
          match.effects.spawn("daggerFlurry", { follow: fighter, flip: !faceRightOnScreen(aim), height: 4, stopAfter: 0.5 });
          match.schedule(0.1, () => match.damageLine(fighter, aim, 50, 15, 17, { impactEffect: "hitSpark", lifeSteal: 0.35 }));
        }
      },
      {
        id: "shadowStep",
        name: "Passo Sombrio",
        slot: "first",
        cooldown: 5,
        actionTime: 0.15,
        pose: "leap",
        description: "Some e reaparece no ponto mirado (ou nas costas de um inimigo perto dele), cortando quem estiver l\xE1.",
        botRange: 150,
        cast(match, fighter, aim) {
          const target = clampTarget(fighter, aim, 150);
          const victim = match.enemiesInRadius(target.x, target.y, 34, fighter)[0];
          match.effects.spawn("blinkOut", { worldX: fighter.x, worldY: fighter.y, palette: SHADOW_BLINK });
          if (victim) {
            const awayX = victim.x - fighter.x, awayY = victim.y - fighter.y, length = Math.hypot(awayX, awayY) || 1;
            match.teleport(fighter, victim.x + awayX / length * 12, victim.y + awayY / length * 12);
          } else {
            match.teleport(fighter, target.x, target.y);
          }
          match.effects.spawn("blinkIn", { worldX: fighter.x, worldY: fighter.y, palette: SHADOW_BLINK });
          match.damageArea(fighter.x, fighter.y, 30, 30, fighter, { impactEffect: "hitSpark" });
        }
      },
      {
        id: "smokeBomb",
        name: "Bomba de Fuma\xE7a",
        slot: "second",
        cooldown: 12,
        actionTime: 0.2,
        pose: "leap",
        description: "Fica invis\xEDvel e mais r\xE1pida por 3 segundos (ou at\xE9 atacar).",
        botRange: 400,
        botWhenHurt: 0.7,
        cast(match, fighter) {
          match.effects.spawn("poof", { worldX: fighter.x, worldY: fighter.y, height: 8, palette: ["#0c0814", "#2c2246", "#4e3e72", "#8a7aa8", "#c8b8e8"] });
          fighter.invisibleUntil = match.time + 3;
          fighter.hasteUntil = Math.max(fighter.hasteUntil, match.time + 3);
        }
      },
      {
        id: "poisonBlades",
        name: "L\xE2minas Venenosas",
        slot: "special",
        cooldown: 9,
        actionTime: 0.35,
        pose: "attack",
        description: "Joga tr\xEAs l\xE2minas em leque. Cada uma envenena: dano ao longo de 2 segundos.",
        botRange: 200,
        cast(match, fighter, aim) {
          for (const turn2 of [-0.24, 0, 0.24]) {
            const angle = Math.atan2(aim.directionY, aim.directionX) + turn2;
            const spread = match.aimFrom(fighter, fighter.x + Math.cos(angle) * 100, fighter.y + Math.sin(angle) * 100);
            match.spawnProjectile(fighter, spread, {
              effect: "arrow",
              effectOptions: { palette: ["#1a3a10", "#3a7a1a", "#8ae04a", "#e8ffb0"], wood: ["#1a1a24", "#2a2a3a", "#50506a", "#9090a8"] },
              speed: 300,
              range: 230,
              damage: 10,
              hitRadius: 8,
              impactEffect: "hitSpark",
              poison: { damage: 5, ticks: 4, interval: 0.5 }
            });
          }
        }
      },
      {
        id: "bladeDance",
        name: "Dan\xE7a das L\xE2minas",
        slot: "ultimate",
        cooldown: 0,
        actionTime: 0.6,
        pose: "cast",
        description: "Suprema: salta de inimigo em inimigo (at\xE9 5 por perto), cortando cada um.",
        botRange: 170,
        cast(match, fighter) {
          const targets = match.enemiesInRadius(fighter.x, fighter.y, 200, fighter).sort((first, second) => Math.hypot(first.x - fighter.x, first.y - fighter.y) - Math.hypot(second.x - fighter.x, second.y - fighter.y)).slice(0, 5);
          if (!targets.length) {
            match.effects.spawn("spinSlash", { follow: fighter, stopAfter: 0.7 });
            match.damageArea(fighter.x, fighter.y, 40, 20, fighter);
            return;
          }
          fighter.invisibleUntil = 0;
          targets.forEach((target, index) => {
            match.schedule(index * 0.2, () => {
              if (!fighter.alive || !target.alive) return;
              match.effects.spawn("blinkOut", { worldX: fighter.x, worldY: fighter.y, palette: SHADOW_BLINK });
              match.teleport(fighter, target.x - 10, target.y + 6);
              match.effects.spawn("doubleSlash", { worldX: target.x, worldY: target.y, height: 4, stopAfter: 0.6 });
              match.damageFighter(target, 34, fighter, { impactEffect: "hitSpark", knockback: 8 });
            });
          });
        }
      }
    ]
  },
  necromancer: {
    id: "necromancer",
    ratings: { damage: 4, range: 4, defense: 2, mobility: 2, difficulty: 4 },
    accessory: null,
    cape: { ramp: ["#3a2a52", "#2a1e3e", "#1c142c", "#100a1c"], trim: "#7aff9a", trimRows: 1, length: 10, flare: 5 },
    name: "Necromante",
    role: "Invoca caveiras, rouba vida",
    maximumHealth: 200,
    speed: 62,
    castingSpeed: 0.75,
    // velocidade enquanto ataca (1 = normal)
    preferredRange: 170,
    palette: {
      main: ["#a890c8", "#6a4e94", "#3e2a60", "#21143a"],
      trim: ["#e2dac2", "#a89e80", "#625a46"],
      seam: "#120a1c",
      gem: "#7aff9a"
    },
    headwear: {
      sink: 3,
      palette: { k: "#120a14", b: "#e2dac2", c: "#7aff9a", d: "#a89e80" },
      rows: [
        "k.........k",
        "bk.......kb",
        "dbk.....kbd",
        ".dbkkkkkbd.",
        ".kbcbcbcbk.",
        ".kkkkkkkkk."
      ]
    },
    poses: {
      ready: withoutOffset(NECRO_READY),
      attack: twoStep(NECRO_CAST, NECRO_SWING, 0.45),
      cast: twoStep(NECRO_RAISE, NECRO_CAST, 0.55)
    },
    abilities: [
      {
        id: "shadowBolt",
        name: "Raio Sombrio",
        slot: "basic",
        cooldown: 0.6,
        actionTime: 0.3,
        pose: "attack",
        description: "Lan\xE7a uma chama sombria.",
        botRange: 230,
        cast(match, fighter, aim) {
          match.spawnProjectile(fighter, aim, {
            effect: "fireball",
            effectOptions: { radius: 4, palette: ["#0a0616", "#1c0e36", "#3a1a6a", "#5a2a9a", "#3aa86a", "#6ae08a", "#a8ffb8", "#e8ffe8", "#ffffff"] },
            speed: 225,
            range: 245,
            damage: 15,
            hitRadius: 10,
            impactEffect: "zapHit"
          });
        }
      },
      {
        id: "hungrySkulls",
        name: "Caveiras Famintas",
        slot: "first",
        cooldown: 11,
        actionTime: 0.45,
        pose: "cast",
        description: "Invoca 2 caveiras de fogo que ca\xE7am o inimigo mais perto por 6 segundos.",
        botRange: 230,
        cast(match, fighter, aim) {
          for (const side of [-1, 1]) match.spawnMinion(fighter, fighter.x + aim.directionY * 18 * side, fighter.y - aim.directionX * 18 * side, 6);
        }
      },
      {
        id: "soulDrain",
        name: "Drenar Alma",
        slot: "second",
        cooldown: 8,
        actionTime: 0.5,
        pose: "cast",
        description: "Suga a vida do inimigo mais perto da mira e cura voc\xEA com ela.",
        botRange: 170,
        botWhenHurt: 0.85,
        cast(match, fighter, aim) {
          const target = clampTarget(fighter, aim, 190);
          const victim = match.enemiesInRadius(target.x, target.y, 60, fighter).sort((first, second) => Math.hypot(first.x - target.x, first.y - target.y) - Math.hypot(second.x - target.x, second.y - target.y))[0];
          if (!victim || Math.hypot(victim.x - fighter.x, victim.y - fighter.y) > 210) return;
          match.effects.spawn("lifeSteal", { follow: victim, flip: victim.x < fighter.x, stopAfter: 1.6 });
          for (let tick = 0; tick < 3; tick++) {
            match.schedule(0.3 + tick * 0.3, () => {
              if (!victim.alive || !fighter.alive) return;
              match.damageFighter(victim, 10, fighter);
              match.healFighter(fighter, 6);
            });
          }
        }
      },
      {
        id: "graveHands",
        name: "M\xE3os da Cova",
        slot: "special",
        cooldown: 13,
        actionTime: 0.5,
        pose: "cast",
        description: "M\xE3os sombrias saem do ch\xE3o no ponto mirado e prendem os inimigos.",
        botRange: 200,
        cast(match, fighter, aim) {
          const target = clampTarget(fighter, aim, 210);
          match.telegraph(target.x, target.y, 32, 0.5, "#9a6aff");
          match.effects.spawn("graspingHands", { worldX: target.x, worldY: target.y, stopAfter: 2.4 });
          match.schedule(0.5, () => match.damageArea(target.x, target.y, 32, 22, fighter, { root: 1.8 }));
        }
      },
      {
        id: "armyOfTheDead",
        name: "Ex\xE9rcito dos Mortos",
        slot: "ultimate",
        cooldown: 0,
        actionTime: 0.9,
        pose: "cast",
        description: "Suprema: uma explos\xE3o sombria empurra todos em volta e 4 caveiras saem ca\xE7ando por 8 segundos.",
        botRange: 190,
        cast(match, fighter) {
          match.effects.spawn("darkExplosion", { worldX: fighter.x, worldY: fighter.y, stopAfter: 2.2 });
          match.schedule(0.5, () => {
            match.damageArea(fighter.x, fighter.y, 90, 26, fighter, { knockback: 26 });
            match.shakeCamera(5, 0.4);
          });
          for (let index = 0; index < 4; index++) {
            const angle = index / 4 * Math.PI * 2;
            match.schedule(0.6 + index * 0.08, () => match.spawnMinion(fighter, fighter.x + Math.cos(angle) * 24, fighter.y + Math.sin(angle) * 24, 8));
          }
        }
      }
    ]
  }
};
var CLASS_ORDER = ["mage", "knight", "archer", "druid", "assassin", "necromancer"];

// src/render/characterRenderer.js
var DYING_SECONDS = 0.55;
var DUMMY_KEYS = ["A", "B", "C", "D", "E", "F", "G", "J", "k", "m"];
function createRecolorTable(palette) {
  const table = /* @__PURE__ */ new Map();
  const target = {
    A: palette.main[0],
    B: palette.main[1],
    C: palette.main[2],
    D: palette.main[3],
    E: palette.trim[0],
    F: palette.trim[1],
    G: palette.trim[2],
    J: palette.seam,
    k: palette.ink ?? "#0e0c14",
    m: palette.gem
  };
  for (const key of DUMMY_KEYS) table.set(hex(DUMMY_PAL[key]) >>> 0, hex(target[key]) >>> 0);
  return table;
}
var FLASH_COLOR = rgb(255, 255, 255) >>> 0;
var ROOT_TINT = rgb(120, 220, 120) >>> 0;
function prepareHeadwear(headwear) {
  if (!headwear) return null;
  return { ...headwear, colors: Object.fromEntries(Object.entries(headwear.palette).map(([key, value]) => [key, hex(value) >>> 0])) };
}
function prepareCape(cape) {
  if (!cape) return null;
  return { ...cape, colors: { ramp: cape.ramp.map((value) => hex(value) >>> 0), ink: hex(cape.ink ?? "#0e0c14") >>> 0, trim: hex(cape.trim ?? cape.ramp[0]) >>> 0 } };
}
var ACCESSORY_COLORS = Object.fromEntries(Object.entries({
  ink: "#0e0c14",
  woodDark: "#3e2618",
  wood: "#6e4630",
  woodLight: "#9a6a40",
  steelDark: "#4a5070",
  steel: "#a8b4d0",
  steelLight: "#eef3ff",
  shieldField: "#2e5aa8",
  shieldFieldLight: "#4a80d8",
  gold: "#e8c060",
  orbCore: "#fff4c0",
  orbMage: "#ff7a3a",
  orbMageDark: "#c0302a",
  orbDruid: "#8af08a",
  orbDruidDark: "#2a9a4a",
  leaf: "#4ea044",
  leafLight: "#86c95a",
  quiver: "#7a4a2a",
  quiverDark: "#4a2a18",
  feather: "#f2ecff",
  featherRed: "#e0453a"
}).map(([name, value]) => [name, hex(value) >>> 0]));
var ORB_LIGHT_MAGE = rgb(120, 50, 10) >>> 0;
var ORB_LIGHT_DRUID = rgb(30, 110, 40) >>> 0;

// src/skins.js
var SKIN_LIST = [
  { id: "padrao", name: "Padr\xE3o", level: 1, swatch: "linear-gradient(135deg,#c04a3a 50%,#d8b048 50%)" },
  { id: "gelo", name: "Gelo", level: 3, swatch: "linear-gradient(135deg,#3aa8e8 50%,#c8dcea 50%)", main: { hue: 198, saturation: 0.85 }, trim: { hue: 210, saturation: 0.35, lighten: 0.12 } },
  { id: "real", name: "Real", level: 6, swatch: "linear-gradient(135deg,#8a3ae0 50%,#f0c030 50%)", main: { hue: 272, saturation: 0.8 }, trim: { hue: 44, saturation: 0.9 } },
  { id: "sombra", name: "Sombra", level: 9, swatch: "linear-gradient(135deg,#3a3448 50%,#e03a5a 50%)", main: { hue: 262, saturation: 0.25, lighten: -0.12 }, trim: { hue: 350, saturation: 0.85 } },
  { id: "lendaria", name: "Lend\xE1ria", level: 12, swatch: "linear-gradient(135deg,#ffcc30 50%,#40d8f0 50%)", main: { hue: 44, saturation: 1, lighten: 0.05 }, trim: { hue: 190, saturation: 0.9, lighten: 0.1 } }
];
var SKINS2 = Object.fromEntries(SKIN_LIST.map((skin) => [skin.id, skin]));
var SKIN_ORDER = SKIN_LIST.map((skin) => skin.id);
var DEFAULT_SKIN = "padrao";
var isSkinUnlocked = (skinId, level2) => Boolean(SKINS2[skinId]) && SKINS2[skinId].level <= level2;
function hexToHsl(hexColor) {
  const red2 = parseInt(hexColor.slice(1, 3), 16) / 255, green2 = parseInt(hexColor.slice(3, 5), 16) / 255, blue2 = parseInt(hexColor.slice(5, 7), 16) / 255;
  const maximum = Math.max(red2, green2, blue2), minimum = Math.min(red2, green2, blue2), lightness = (maximum + minimum) / 2;
  if (maximum === minimum) return [0, 0, lightness];
  const delta = maximum - minimum;
  const saturation = lightness > 0.5 ? delta / (2 - maximum - minimum) : delta / (maximum + minimum);
  let hue;
  if (maximum === red2) hue = (green2 - blue2) / delta + (green2 < blue2 ? 6 : 0);
  else if (maximum === green2) hue = (blue2 - red2) / delta + 2;
  else hue = (red2 - green2) / delta + 4;
  return [hue * 60, saturation, lightness];
}
function hslToHex(hue, saturation, lightness) {
  const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation, second = chroma * (1 - Math.abs(hue / 60 % 2 - 1)), match = lightness - chroma / 2;
  const [red2, green2, blue2] = hue < 60 ? [chroma, second, 0] : hue < 120 ? [second, chroma, 0] : hue < 180 ? [0, chroma, second] : hue < 240 ? [0, second, chroma] : hue < 300 ? [second, 0, chroma] : [chroma, 0, second];
  const toHex2 = (value) => Math.round(Math.max(0, Math.min(1, value + match)) * 255).toString(16).padStart(2, "0");
  return `#${toHex2(red2)}${toHex2(green2)}${toHex2(blue2)}`;
}
function shift(hexColor, rule) {
  if (!rule || typeof hexColor !== "string" || !hexColor.startsWith("#")) return hexColor;
  const [, saturation, lightness] = hexToHsl(hexColor);
  return hslToHex(rule.hue, Math.min(1, Math.max(saturation, 0.25) * rule.saturation + (rule.saturation > 0.6 ? 0.1 : 0)), Math.max(0.04, Math.min(0.96, lightness + (rule.lighten ?? 0))));
}
var skinnedCache = /* @__PURE__ */ new Map();
function applySkin(classDefinition, skinId = DEFAULT_SKIN) {
  const skin = SKINS2[skinId];
  if (!skin || skin.id === DEFAULT_SKIN) return classDefinition;
  const key = `${classDefinition.id}:${skin.id}`;
  if (skinnedCache.has(key)) return skinnedCache.get(key);
  const palette = classDefinition.palette;
  const skinned = {
    ...classDefinition,
    skinId: skin.id,
    palette: { ...palette, main: palette.main.map((color) => shift(color, skin.main)), trim: palette.trim.map((color) => shift(color, skin.trim)), seam: shift(palette.seam, { ...skin.main, lighten: -0.05 }) },
    cape: classDefinition.cape ? { ...classDefinition.cape, ramp: classDefinition.cape.ramp.map((color) => shift(color, skin.main)), trim: classDefinition.cape.trim ? shift(classDefinition.cape.trim, skin.trim) : void 0 } : null,
    headwear: classDefinition.headwear ? {
      ...classDefinition.headwear,
      // o contorno ("k") e pontos brancos ficam; o resto segue a roupa
      palette: Object.fromEntries(Object.entries(classDefinition.headwear.palette).map(([key2, color]) => [key2, key2 === "k" || color.toLowerCase() === "#ffffff" ? color : shift(color, key2 === "c" || key2 === "b" && classDefinition.id === "druid" ? skin.trim : skin.main)]))
    } : null
  };
  skinnedCache.set(key, skinned);
  return skinned;
}

// src/items.js
var ITEMS = {
  boots: { id: "boots", name: "Botas Aladas", effect: "+12% de velocidade", icon: "\u{1F97E}", speedBonus: 0.12 },
  amulet: { id: "amulet", name: "Amuleto R\xFAnico", effect: "+40 de vida m\xE1xima", icon: "\u{1F4FF}", healthBonus: 40 },
  tome: { id: "tome", name: "Tomo Antigo", effect: "magias recarregam 20% mais r\xE1pido", icon: "\u{1F4D5}", cooldownReduction: 0.2 },
  blade: { id: "blade", name: "Pedra de Afiar", effect: "+15% de dano", icon: "\u{1F5E1}\uFE0F", damageBonus: 0.15 },
  cloak: { id: "cloak", name: "Manto de Ferro", effect: "-15% de dano recebido", icon: "\u{1F6E1}\uFE0F", damageReduction: 0.15 }
};
var ITEM_ORDER = ["boots", "amulet", "tome", "blade", "cloak"];
var CHEST_COUNT = 6;
var CHEST_HEAL = 40;
function itemBonus(fighter, key) {
  let total = 0;
  for (const itemId of fighter.items) total += ITEMS[itemId][key] ?? 0;
  return total;
}

// src/entities/fighter.js
var preparedDefinitions = /* @__PURE__ */ new Map();
function prepareClassDefinition(classDefinition) {
  const key = `${classDefinition.id}:${classDefinition.skinId ?? DEFAULT_SKIN}`;
  if (!preparedDefinitions.has(key)) {
    preparedDefinitions.set(key, { ...classDefinition, headwear: prepareHeadwear(classDefinition.headwear), preparedCape: prepareCape(classDefinition.cape) });
  }
  return preparedDefinitions.get(key);
}
var nextFighterId = 1;
var ULTIMATE_FULL = 100;
var Fighter = class {
  constructor({ name, classDefinition, isPlayer, x, y, skinId = DEFAULT_SKIN, team = null }) {
    this.id = nextFighterId++;
    this.name = name;
    this.skinId = skinId;
    const skinned = applySkin(classDefinition, skinId);
    this.classDefinition = prepareClassDefinition(skinned);
    this.recolorTable = createRecolorTable(skinned.palette);
    this.team = team ?? this.id;
    this.items = [];
    this.invisibleUntil = 0;
    this.emote = null;
    this.isPlayer = isPlayer;
    this.x = x;
    this.y = y;
    this.maximumHealth = classDefinition.maximumHealth;
    this.health = this.maximumHealth;
    this.alive = true;
    this.kills = 0;
    this.placement = 0;
    this.eliminatedBy = null;
    this.facingScreenAngle = Math.PI / 2;
    this.aimDirectionX = 1;
    this.aimDirectionY = 0;
    this.isMoving = false;
    this.walkCycle = 0;
    this.cooldownReadyAt = { basic: 0, first: 0, second: 0, special: 0, ultimate: 0 };
    this.ultimateCharge = 0;
    this.action = null;
    this.dash = null;
    this.knockbackX = 0;
    this.knockbackY = 0;
    this.slideVelocityX = 0;
    this.slideVelocityY = 0;
    this.flashUntil = 0;
    this.stunnedUntil = 0;
    this.rootedUntil = 0;
    this.shieldUntil = 0;
    this.hasteUntil = 0;
    this.empoweredUntil = 0;
    this.lastZoneDamageAt = 0;
    this.hitReactUntil = 0;
    this.dyingSince = null;
    this.visibleFrom = 0;
  }
  abilityFor(slot) {
    return this.classDefinition.abilities.find((ability) => ability.slot === slot);
  }
  isStunned(time) {
    return this.stunnedUntil > time;
  }
  canAct(time) {
    return this.alive && !this.isStunned(time) && !this.dash;
  }
  canMove(time) {
    return this.alive && !this.isStunned(time) && this.rootedUntil <= time && !this.dash;
  }
  currentSpeed(time) {
    const hasteBonus = (this.hasteUntil > time ? 1.35 : 1) * (1 + itemBonus(this, "speedBonus"));
    const castingPenalty = this.action ? this.classDefinition.castingSpeed ?? 0.85 : 1;
    return this.classDefinition.speed * hasteBonus * castingPenalty;
  }
  damageMultiplier(time) {
    return (this.empoweredUntil > time ? 1.3 : 1) * (1 + itemBonus(this, "damageBonus"));
  }
  isInvisible(time) {
    return this.invisibleUntil > time;
  }
  hasItem(itemId) {
    return this.items.includes(itemId);
  }
  /** Recebe um item do baú; o amuleto aumenta a vida máxima na hora. */
  giveItem(itemId) {
    if (this.hasItem(itemId)) return false;
    this.items.push(itemId);
    const healthBonus = ITEMS[itemId].healthBonus ?? 0;
    if (healthBonus) {
      this.maximumHealth += healthBonus;
      this.health += healthBonus;
    }
    return true;
  }
  get ultimateReady() {
    return this.ultimateCharge >= ULTIMATE_FULL;
  }
  cooldownRemaining(slot, time) {
    return Math.max(0, this.cooldownReadyAt[slot] - time);
  }
};

// src/isometric.js
function worldToScreen(worldX, worldY) {
  return { x: worldX - worldY, y: (worldX + worldY) / 2 };
}
function screenVectorToWorldDirection(screenDeltaX, screenDeltaY) {
  const worldDeltaX = screenDeltaY + screenDeltaX / 2;
  const worldDeltaY = screenDeltaY - screenDeltaX / 2;
  const length = Math.hypot(worldDeltaX, worldDeltaY) || 1;
  return { x: worldDeltaX / length, y: worldDeltaY / length };
}
function worldDirectionToScreenAngle(worldDirectionX, worldDirectionY) {
  return Math.atan2((worldDirectionX + worldDirectionY) / 2, worldDirectionX - worldDirectionY);
}

// src/random.js
function createRandom(seed2) {
  let state = seed2 >>> 0;
  const next = () => {
    state = state + 1831565813 >>> 0;
    let value = state;
    value = Math.imul(value ^ value >>> 15, value | 1);
    value ^= value + Math.imul(value ^ value >>> 7, value | 61);
    return ((value ^ value >>> 14) >>> 0) / 4294967296;
  };
  return {
    next,
    range: (minimum, maximum) => minimum + next() * (maximum - minimum),
    integer: (minimum, maximum) => Math.floor(minimum + next() * (maximum - minimum + 1)),
    chance: (probability) => next() < probability,
    pick: (list) => list[Math.floor(next() * list.length)]
  };
}
function hashToUnit(integerX, integerY, seed2) {
  let value = Math.imul(integerX, 374761393) + Math.imul(integerY, 668265263) + Math.imul(seed2, 2147483647);
  value = Math.imul(value ^ value >>> 13, 1274126177);
  return ((value ^ value >>> 16) >>> 0) / 4294967296;
}
function valueNoise(x, y, seed2 = 0) {
  const cellX = Math.floor(x), cellY = Math.floor(y);
  const fractionX = x - cellX, fractionY = y - cellY;
  const smoothX = fractionX * fractionX * (3 - 2 * fractionX);
  const smoothY = fractionY * fractionY * (3 - 2 * fractionY);
  const topLeft = hashToUnit(cellX, cellY, seed2), topRight = hashToUnit(cellX + 1, cellY, seed2);
  const bottomLeft = hashToUnit(cellX, cellY + 1, seed2), bottomRight = hashToUnit(cellX + 1, cellY + 1, seed2);
  const top = topLeft + (topRight - topLeft) * smoothX;
  const bottom = bottomLeft + (bottomRight - bottomLeft) * smoothX;
  return top + (bottom - top) * smoothY;
}
function pixelNoise(x, y, seed2 = 0) {
  return hashToUnit(x | 0, y | 0, seed2);
}

// src/render/pixelSprites.js
var TRANSPARENT = 0;
function createSprite(width2, height2, anchorX, anchorY) {
  return { width: width2, height: height2, anchorX, anchorY, pixels: new Uint32Array(width2 * height2), glow: null, swayRows: 0, swayAmount: 0 };
}
function addOutline(sprite, outlineColor) {
  const { width: width2, height: height2, pixels } = sprite;
  const copy = pixels.slice();
  for (let y = 0; y < height2; y++) {
    for (let x = 0; x < width2; x++) {
      if (copy[y * width2 + x] !== TRANSPARENT) continue;
      const touches = x > 0 && copy[y * width2 + x - 1] || x < width2 - 1 && copy[y * width2 + x + 1] || y > 0 && copy[(y - 1) * width2 + x] || y < height2 - 1 && copy[(y + 1) * width2 + x];
      if (touches) pixels[y * width2 + x] = outlineColor;
    }
  }
}
function rampColor(ramp3, value) {
  const index = Math.max(0, Math.min(ramp3.length - 1, Math.round(value * (ramp3.length - 1))));
  return ramp3[index];
}
function createTreeSprite(seed2) {
  const random = createRandom(seed2);
  const width2 = 44, height2 = 58;
  const sprite = createSprite(width2, height2, 22, 55);
  const leafRamp = ["#173a2a", "#1f5a34", "#2f7a3a", "#4ea044", "#86c95a", "#c4ec7a"].map(hex);
  const barkRamp = ["#2a1a1e", "#4a2e2a", "#6e4630", "#93633e"].map(hex);
  const ink = hex("#0f1a16");
  for (let y = 34; y < 56; y++) {
    const halfWidth = y > 51 ? 3.5 : 2.5;
    for (let x = Math.round(22 - halfWidth); x <= Math.round(22 + halfWidth); x++) {
      const light = 1 - (x - (22 - halfWidth)) / (halfWidth * 2);
      const groove = pixelNoise(x, y * 0.5, seed2) < 0.18 ? -0.35 : 0;
      sprite.pixels[y * width2 + x] = rampColor(barkRamp, Math.max(0, light * 0.9 + groove));
    }
  }
  const blobs = [[22, 22, 15]];
  for (let index = 0; index < 5; index++) {
    const angle = random.range(0, Math.PI * 2);
    blobs.push([22 + Math.cos(angle) * random.range(6, 10), 22 + Math.sin(angle) * random.range(4, 9), random.range(7, 10)]);
  }
  for (let y = 0; y < 44; y++) {
    for (let x = 0; x < width2; x++) {
      let bestLight = -Infinity;
      for (const [centerX, centerY, radius] of blobs) {
        const deltaX = (x - centerX) / radius, deltaY = (y - centerY) / radius;
        const distanceSquared = deltaX * deltaX + deltaY * deltaY;
        if (distanceSquared > 1) continue;
        const depth = Math.sqrt(1 - distanceSquared);
        const light = -0.55 * deltaX - 0.65 * deltaY + 0.6 * depth;
        if (light > bestLight) bestLight = light;
      }
      if (bestLight === -Infinity) continue;
      const clumps = valueNoise(x * 0.35, y * 0.35, seed2) - 0.5;
      const dither = (pixelNoise(x, y, seed2 + 7) - 0.5) * 0.18;
      const value = Math.max(0, Math.min(1, 0.35 + bestLight * 0.45 + clumps * 0.45 + dither));
      sprite.pixels[y * width2 + x] = rampColor(leafRamp, value);
    }
  }
  for (let index = 0; index < 4; index++) {
    const x = random.integer(12, 32), y = random.integer(10, 32);
    if (sprite.pixels[y * width2 + x]) sprite.pixels[y * width2 + x] = hex("#ff6a8a");
  }
  addOutline(sprite, ink);
  sprite.swayRows = 36;
  sprite.swayAmount = 1;
  return sprite;
}
function createRockSprite(seed2) {
  const random = createRandom(seed2);
  const width2 = 30, height2 = 24;
  const sprite = createSprite(width2, height2, 15, 21);
  const stoneRamp = ["#2c2838", "#463f58", "#635a78", "#8a82a0", "#b8b2c8"].map(hex);
  const mossRamp = ["#2f5a34", "#4e8a40"].map(hex);
  const ink = hex("#141220");
  const radiusX = random.range(11, 13), radiusY = random.range(8, 9.5);
  for (let y = 0; y < height2; y++) {
    for (let x = 0; x < width2; x++) {
      const deltaX = (x - 15) / radiusX, deltaY = (y - 13) / radiusY;
      const angle = Math.atan2(deltaY, deltaX);
      const bump = 1 + 0.12 * Math.sin(angle * 3 + seed2) + 0.06 * Math.sin(angle * 7 + seed2 * 2);
      if (deltaX * deltaX + deltaY * deltaY > bump * bump || y > 21) continue;
      const facet = Math.floor((angle + Math.PI) / (Math.PI / 3));
      const light = -0.6 * deltaX - 0.7 * deltaY + (facet % 2 ? 0.1 : -0.05);
      let color = rampColor(stoneRamp, Math.max(0, Math.min(1, 0.5 + light * 0.45 + (pixelNoise(x, y, seed2) - 0.5) * 0.15)));
      if (deltaY < -0.45 && valueNoise(x * 0.4, y * 0.4, seed2) > 0.55) color = rampColor(mossRamp, deltaX < 0 ? 1 : 0);
      sprite.pixels[y * width2 + x] = color;
    }
  }
  addOutline(sprite, ink);
  return sprite;
}
function createPillarSprite(seed2) {
  const random = createRandom(seed2);
  const width2 = 22, height2 = 52;
  const sprite = createSprite(width2, height2, 11, 49);
  const stoneRamp = ["#3a3450", "#57507a", "#7a73a0", "#a49ec4", "#d2cee6"].map(hex);
  const mortar = hex("#2a2540");
  const moss = hex("#4e8a40");
  const runeGlow = hex("#7ef0ff");
  const brokenTop = random.integer(6, 16);
  for (let y = 0; y < height2; y++) {
    for (let x = 0; x < width2; x++) {
      const isBase = y >= 44;
      const halfWidth = isBase ? 10 : 7;
      if (Math.abs(x - 11) > halfWidth || y > 49) continue;
      const jagged = brokenTop + Math.round(Math.sin(x * 1.7 + seed2) * 2 + (x % 3 === 0 ? 2 : 0));
      if (!isBase && y < jagged) continue;
      const light = 1 - (x - (11 - halfWidth)) / (halfWidth * 2);
      let color = rampColor(stoneRamp, Math.max(0, Math.min(1, 0.25 + light * 0.65 + (pixelNoise(x, y, seed2) - 0.5) * 0.12)));
      const blockRow = Math.floor((y - 2) / 8);
      if ((y - 2) % 8 === 0 || (x + blockRow * 4) % 9 === 0 && !isBase) color = mortar;
      if (isBase && y === 44) color = stoneRamp[4];
      if (y < jagged + 3 && pixelNoise(x, y, seed2 + 3) < 0.45) color = moss;
      sprite.pixels[y * width2 + x] = color;
    }
  }
  sprite.glow = new Uint32Array(width2 * height2);
  for (const [x, y] of [[11, 26], [10, 27], [12, 27], [11, 28], [11, 29], [10, 30], [12, 30]]) {
    sprite.pixels[y * width2 + x] = runeGlow;
    sprite.glow[y * width2 + x] = rgb(40, 150, 170);
  }
  addOutline(sprite, hex("#151225"));
  return sprite;
}
var SHADOW_COLOR = (90 << 24 | rgb(8, 6, 20) & 16777215) >>> 0;
var CHEST_COLORS = {
  d: "#3a1e10",
  w: "#6e3a1c",
  m: "#9a5a2a",
  l: "#c98a44",
  g: "#8a6410",
  y: "#e8b830",
  Y: "#fff0a0",
  k: "#1a0e08",
  i: "#ffe9a8"
};
var CHEST_CLOSED = [
  "..dddddddddddd..",
  ".dwmmmlmmmmlmmd.",
  "dwmlllmlllmlllmd",
  "dgyygmmmmmmgyygd",
  "dwmmmmgYYgmmmmwd",
  "dddddgyYYygddddd",
  "dgyywmgyygmwyygd",
  "dwmmmmmggmmmmmwd",
  "dwlllmmmmmmlllwd",
  "dwmmmmmmmmmmmmwd",
  "dgyywmmmmmmwyygd",
  ".dddddddddddddd."
];
var CHEST_OPEN = [
  "..dddddddddddd..",
  ".dwmmmlmmmmlmmd.",
  "dgyywmmmmmmwyygd",
  "dkkkkkkkkkkkkkkd",
  "dkkiyiYikkyiyikd",
  "dgyyikYyiYkiyygd",
  "dgyywmgyygmwyygd",
  "dwmmmmmggmmmmmwd",
  "dwlllmmmmmmlllwd",
  "dwmmmmmmmmmmmmwd",
  "dgyywmmmmmmwyygd",
  ".dddddddddddddd."
];
function spriteFromRows(rows, colors, glowKeys = "") {
  const width2 = rows[0].length, height2 = rows.length;
  const sprite = createSprite(width2, height2, Math.floor(width2 / 2), height2 - 1);
  sprite.glow = glowKeys ? new Uint32Array(width2 * height2) : null;
  const palette = Object.fromEntries(Object.entries(colors).map(([key, value]) => [key, hex(value)]));
  rows.forEach((row, y) => {
    for (let x = 0; x < width2; x++) {
      const key = row[x];
      if (key === ".") continue;
      sprite.pixels[y * width2 + x] = palette[key];
      if (glowKeys.includes(key)) sprite.glow[y * width2 + x] = rgb(120, 90, 20);
    }
  });
  return sprite;
}
var CHEST_SPRITES = {
  closed: spriteFromRows(CHEST_CLOSED, CHEST_COLORS, "Y"),
  open: spriteFromRows(CHEST_OPEN, CHEST_COLORS, "iY")
};

// src/render/decorSprites.js
var setPixel = (sprite, x, y, color) => {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 0 || y < 0 || x >= sprite.width || y >= sprite.height) return;
  sprite.pixels[y * sprite.width + x] = color;
};
var setGlow = (sprite, x, y, light) => {
  if (!sprite.glow) sprite.glow = new Uint32Array(sprite.width * sprite.height);
  x = Math.round(x);
  y = Math.round(y);
  if (x < 0 || y < 0 || x >= sprite.width || y >= sprite.height) return;
  sprite.glow[y * sprite.width + x] = light;
};
function createPineSprite(seed2) {
  const random = createRandom(seed2);
  const width2 = 36, height2 = 66;
  const sprite = createSprite(width2, height2, 18, 63);
  const needleRamp = ["#0e2a26", "#14403a", "#1c5a46", "#2c7a52", "#4a9a5e", "#7cc070"].map(hex);
  const barkRamp = ["#24161a", "#3e2624", "#5e3a2a"].map(hex);
  for (let y = 50; y < 64; y++) for (let x = 16; x <= 20; x++) setPixel(sprite, x, y, rampColor(barkRamp, 1 - (x - 16) / 5));
  const layers = random.integer(4, 5);
  const top = 2, bottom = 54;
  for (let layer = 0; layer < layers; layer++) {
    const layerTop = top + layer * (bottom - top - 12) / layers;
    const layerBottom = layerTop + 14 + layer * 2;
    const halfWidth = 5 + layer * 3.4;
    for (let y = Math.floor(layerTop); y <= layerBottom; y++) {
      const progress = (y - layerTop) / (layerBottom - layerTop);
      const span = halfWidth * Math.pow(progress, 0.8);
      const jag = y > layerBottom - 3 ? Math.round(Math.sin(y * 3 + layer) * 1.5) : 0;
      for (let x = Math.round(18 - span); x <= Math.round(18 + span + jag); x++) {
        if (y === Math.floor(layerBottom) && (x + layer) % 3 === 0) continue;
        const across = (x - 18) / (span + 0.5);
        const light = 0.55 - across * 0.4 - progress * 0.35 + (pixelNoise(x, y, seed2) - 0.5) * 0.25 + (1 - layer / layers) * 0.15;
        setPixel(sprite, x, y, rampColor(needleRamp, Math.max(0, Math.min(1, light))));
      }
    }
  }
  addOutline(sprite, hex("#08140f"));
  sprite.swayRows = 30;
  sprite.swayAmount = 1;
  return sprite;
}
function createBushSprite(seed2) {
  const random = createRandom(seed2);
  const width2 = 24, height2 = 17;
  const sprite = createSprite(width2, height2, 12, 15);
  const leafRamp = ["#173a2a", "#21583a", "#33783e", "#55a048", "#8ccc5c"].map(hex);
  const berry = random.chance(0.5) ? hex("#e0453a") : hex("#7ab8ff");
  const blobs = [[12, 9, 7], [7, 11, 5], [17, 11, 5], [12, 6, 5]];
  for (let y = 0; y < height2; y++) for (let x = 0; x < width2; x++) {
    let best = -Infinity;
    for (const [centerX, centerY, radius] of blobs) {
      const deltaX = (x - centerX) / radius, deltaY = (y - centerY) / radius, distance = deltaX * deltaX + deltaY * deltaY;
      if (distance <= 1) best = Math.max(best, -0.6 * deltaX - 0.7 * deltaY + 0.5 * Math.sqrt(1 - distance));
    }
    if (best === -Infinity || y > 15) continue;
    setPixel(sprite, x, y, rampColor(leafRamp, Math.max(0, Math.min(1, 0.4 + best * 0.45 + (pixelNoise(x, y, seed2) - 0.5) * 0.3))));
  }
  for (let index = 0; index < 4; index++) {
    const x = random.integer(5, 19), y = random.integer(5, 13);
    if (sprite.pixels[y * width2 + x]) setPixel(sprite, x, y, berry);
  }
  addOutline(sprite, hex("#0b1a12"));
  sprite.swayRows = 8;
  sprite.swayAmount = 0.4;
  return sprite;
}
function createCrystalSprite(seed2, size = 1) {
  const random = createRandom(seed2);
  const purple = random.chance(0.5);
  const ramp3 = (purple ? ["#2a1450", "#4a2490", "#7a48d8", "#b48aff", "#ecdcff"] : ["#0c2a44", "#145a80", "#2a9ac8", "#7ae0ff", "#e8fcff"]).map(hex);
  const glowColor = purple ? rgb(34, 14, 60) : rgb(10, 44, 62);
  const width2 = Math.round(30 * size), height2 = Math.round(40 * size);
  const sprite = createSprite(width2, height2, Math.round(width2 / 2), height2 - 3);
  const shards = [];
  const shardCount = size > 0.8 ? random.integer(3, 5) : random.integer(2, 3);
  for (let index = 0; index < shardCount; index++) {
    shards.push({
      baseX: width2 / 2 + random.range(-width2 * 0.28, width2 * 0.28),
      baseY: height2 - 4 - random.range(0, 3),
      length: random.range(height2 * 0.4, height2 * 0.85) * (index === 0 ? 1.1 : 0.8),
      halfWidth: random.range(2.2, 3.6) * size + 1,
      tilt: random.range(-0.45, 0.45)
    });
  }
  shards.sort((first, second) => first.baseY - second.baseY || first.length - second.length);
  for (const shard2 of shards) {
    const directionX = Math.sin(shard2.tilt), directionY = -Math.cos(shard2.tilt);
    for (let along2 = 0; along2 <= shard2.length; along2 += 0.5) {
      const tipNarrowing = along2 > shard2.length - shard2.halfWidth * 2 ? (shard2.length - along2) / (shard2.halfWidth * 2) : 1;
      const halfWidth = shard2.halfWidth * Math.max(0, tipNarrowing);
      for (let across = -halfWidth; across <= halfWidth; across += 0.5) {
        const x = shard2.baseX + directionX * along2 - directionY * across;
        const y = shard2.baseY + directionY * along2 + directionX * across;
        const face = across < -halfWidth * 0.2 ? 0.85 : across > halfWidth * 0.35 ? 0.25 : 0.55;
        const shine = along2 > shard2.length * 0.55 && Math.abs(across + halfWidth * 0.5) < 0.6 ? 0.3 : 0;
        setPixel(sprite, x, y, rampColor(ramp3, Math.min(1, face + shine)));
        if (face > 0.5) setGlow(sprite, x, y, glowColor);
      }
    }
  }
  for (let x = Math.round(width2 * 0.2); x < Math.round(width2 * 0.8); x++) for (let y = height2 - 5; y < height2 - 2; y++) {
    if (pixelNoise(x, y, seed2) < 0.3) continue;
    setPixel(sprite, x, y, rampColor(["#2c2838", "#463f58", "#635a78"].map(hex), 1 - (y - height2 + 5) / 3));
  }
  addOutline(sprite, hex("#0c0818"));
  return sprite;
}
function createObeliskSprite() {
  const width2 = 26, height2 = 78;
  const sprite = createSprite(width2, height2, 13, 74);
  const stoneRamp = ["#1c1830", "#2c2648", "#40386a", "#5a5290", "#7a72b0"].map(hex);
  const rune = hex("#7ef0ff");
  for (let y = 0; y < height2; y++) for (let x = 0; x < width2; x++) {
    let halfWidth;
    if (y < 10) halfWidth = y / 10 * 6;
    else if (y < 64) halfWidth = 6 + (y - 10) * 0.04;
    else halfWidth = 11;
    if (Math.abs(x - 13) > halfWidth || y > 75) continue;
    const across = (x - 13) / (halfWidth + 0.5);
    let value = 0.45 - across * 0.45 + (pixelNoise(x, y, 31) - 0.5) * 0.12;
    if (y >= 64 && (y === 64 || y === 70)) value = 0.95;
    if (y < 10 && x < 13) value += 0.2;
    setPixel(sprite, x, y, rampColor(stoneRamp, Math.max(0, Math.min(1, value))));
  }
  const glyphs = [[0, 0], [0, 1], [1, 1], [-1, 2], [0, 3], [1, 3], [0, 4]];
  for (let block = 0; block < 6; block++) {
    const baseY = 16 + block * 8;
    for (const [offsetX, offsetY] of glyphs) {
      if ((block + offsetY) % 3 === 0 && offsetX !== 0) continue;
      setPixel(sprite, 13 + offsetX, baseY + offsetY, rune);
      setGlow(sprite, 13 + offsetX, baseY + offsetY, rgb(40, 160, 190));
    }
  }
  addOutline(sprite, hex("#0a0816"));
  return sprite;
}
function createGrassTuftSprite(seed2) {
  const random = createRandom(seed2);
  const width2 = 9, height2 = 8;
  const sprite = createSprite(width2, height2, 4, 7);
  const ramp3 = ["#1f4a33", "#2f6a3a", "#4a8c46", "#6cb050", "#9ad064"].map(hex);
  const blades = random.integer(4, 6);
  for (let blade2 = 0; blade2 < blades; blade2++) {
    const baseX = 1 + random.range(0, 7), bladeHeight = random.integer(4, 7), lean = random.range(-0.5, 0.5);
    for (let step = 0; step < bladeHeight; step++) setPixel(sprite, baseX + lean * step, 7 - step, rampColor(ramp3, step / bladeHeight * 0.9 + 0.1));
  }
  sprite.swayRows = 6;
  sprite.swayAmount = 1;
  return sprite;
}
function createFlowerSprite(seed2) {
  const random = createRandom(seed2);
  const width2 = 11, height2 = 9;
  const sprite = createSprite(width2, height2, 5, 8);
  const petalOptions = [["#ffd84a", "#fff4a0"], ["#ff7ab8", "#ffc8e4"], ["#e8f0ff", "#ffffff"], ["#9ad0ff", "#e0f4ff"], ["#ff8a4a", "#ffd0a0"]];
  const [petal, petalLight] = random.pick(petalOptions).map(hex);
  const stem = hex("#2f6a3a"), center = hex("#a8562a");
  const count = random.integer(2, 4);
  for (let index = 0; index < count; index++) {
    const x = random.integer(2, 8), top = random.integer(1, 4);
    for (let y = top + 1; y < 9; y++) setPixel(sprite, x, y, stem);
    setPixel(sprite, x - 1, top, petal);
    setPixel(sprite, x + 1, top, petal);
    setPixel(sprite, x, top - 1, petalLight);
    setPixel(sprite, x, top + 1, petal);
    setPixel(sprite, x, top, center);
  }
  setPixel(sprite, 3, 8, hex("#4a8c46"));
  setPixel(sprite, 7, 8, hex("#4a8c46"));
  sprite.swayRows = 6;
  sprite.swayAmount = 1;
  return sprite;
}
function createMushroomSprite(seed2) {
  const random = createRandom(seed2);
  const width2 = 10, height2 = 8;
  const sprite = createSprite(width2, height2, 5, 7);
  const isRed = random.chance(0.6);
  const cap = (isRed ? ["#7a1a2a", "#c8303a", "#ff5a4a"] : ["#4a3a6a", "#7a5aa8", "#b08ae0"]).map(hex);
  const stalk = hex("#e8dcc8"), dot2 = hex("#fff4e0");
  const mushrooms = random.integer(1, 2);
  for (let index = 0; index < mushrooms; index++) {
    const centerX = index === 0 ? 4 : 7, capY = index === 0 ? 2 : 4, radius = index === 0 ? 3 : 2;
    for (let y = capY + 1; y < 8; y++) setPixel(sprite, centerX, y, stalk);
    for (let x = -radius; x <= radius; x++) for (let y = -radius; y <= 0; y++) {
      if (x * x + y * y * 2 > radius * radius + 1) continue;
      setPixel(sprite, centerX + x, capY + y, cap[Math.max(0, Math.min(2, 1 - Math.sign(x) - (y < -1 ? -1 : 0)))]);
    }
    setPixel(sprite, centerX - 1, capY - 1, dot2);
    if (radius > 2) setPixel(sprite, centerX + 1, capY - 2, dot2);
  }
  addOutline(sprite, hex("#1a0c14"));
  return sprite;
}
function createReedsSprite(seed2) {
  const random = createRandom(seed2);
  const width2 = 11, height2 = 18;
  const sprite = createSprite(width2, height2, 5, 17);
  const stem = ["#2f6a3a", "#4a8c46", "#86c95a"].map(hex), head3 = hex("#6a3a24"), headLight = hex("#8e5a34");
  const count = random.integer(3, 5);
  for (let index = 0; index < count; index++) {
    const x = random.integer(1, 9), top = random.integer(1, 8);
    for (let y = top; y < 18; y++) setPixel(sprite, x + (y < 6 ? 0 : 0), y, stem[(x + y) % 3]);
    if (random.chance(0.7)) for (let y = top; y < top + 4; y++) {
      setPixel(sprite, x, y, head3);
      setPixel(sprite, x + 1, y, y === top ? headLight : head3);
    }
  }
  sprite.swayRows = 12;
  sprite.swayAmount = 1;
  return sprite;
}
function createFernSprite(seed2) {
  const random = createRandom(seed2);
  const width2 = 15, height2 = 9;
  const sprite = createSprite(width2, height2, 7, 8);
  const ramp3 = ["#173a2a", "#2a5a34", "#3e7a3e", "#5a9a48"].map(hex);
  const fronds = random.integer(4, 6);
  for (let frond = 0; frond < fronds; frond++) {
    const angle = Math.PI + frond / (fronds - 1) * Math.PI + random.range(-0.15, 0.15);
    const length = random.range(5, 7.5);
    for (let step = 0; step <= length; step += 0.5) {
      const x = 7 + Math.cos(angle) * step, y = 8 + Math.sin(angle) * step * 0.9 + step / length * (step / length) * 3;
      setPixel(sprite, x, y, rampColor(ramp3, 0.3 + step / length * 0.6));
      if (Math.round(step * 2) % 3 === 0) setPixel(sprite, x, y - 1, ramp3[3]);
    }
  }
  sprite.swayRows = 6;
  sprite.swayAmount = 1;
  return sprite;
}
function createSmallStonesSprite(seed2) {
  const random = createRandom(seed2);
  const width2 = 10, height2 = 6;
  const sprite = createSprite(width2, height2, 5, 5);
  const ramp3 = ["#3e3a52", "#5a5478", "#8a82a0"].map(hex);
  for (let index = 0; index < random.integer(2, 3); index++) {
    const centerX = random.integer(2, 7), centerY = random.integer(2, 4), radius = random.range(1.2, 2.2);
    for (let y = -2; y <= 2; y++) for (let x = -3; x <= 3; x++) {
      if (x * x / (radius * radius * 1.4) + y * y / (radius * radius * 0.7) > 1) continue;
      setPixel(sprite, centerX + x, centerY + y, ramp3[x < 0 && y < 0 ? 2 : y > 0 ? 0 : 1]);
    }
  }
  addOutline(sprite, hex("#16121f"));
  return sprite;
}
function createStumpSprite() {
  const width2 = 18, height2 = 14;
  const sprite = createSprite(width2, height2, 9, 12);
  const bark = ["#2a1a1e", "#4a2e2a", "#6e4630"].map(hex), ring3 = ["#8a643e", "#c8a068", "#e0c088"].map(hex);
  for (let y = 2; y <= 12; y++) for (let x = 1; x <= 16; x++) {
    const deltaX = (x - 8.5) / 7;
    if (Math.abs(deltaX) > 1) continue;
    const topEdge = 5 - 2.6 * Math.sqrt(Math.max(0, 1 - deltaX * deltaX));
    const bottomOfTop = 5 + 2.6 * Math.sqrt(Math.max(0, 1 - deltaX * deltaX));
    if (y < topEdge) continue;
    if (y <= bottomOfTop) {
      const radius = Math.hypot(deltaX * 7, (y - 5) * 2.6);
      sprite.pixels[y * width2 + x] = ring3[Math.floor(radius / 1.6) % 2 === 0 ? 2 : 1];
      if (radius > 6) sprite.pixels[y * width2 + x] = ring3[0];
    } else sprite.pixels[y * width2 + x] = bark[deltaX < -0.3 ? 2 : deltaX > 0.4 ? 0 : 1];
  }
  addOutline(sprite, hex("#140c0e"));
  return sprite;
}

// src/render/mapSprites.js
var channelsOf = (color) => [color & 255, color >>> 8 & 255, color >>> 16 & 255, color >>> 24];
var luminance = (red2, green2, blue2) => (0.3 * red2 + 0.59 * green2 + 0.11 * blue2) / 255;
function recolorSprite(sprite, recolor, glowRecolor = null) {
  const copy = { ...sprite, pixels: new Uint32Array(sprite.pixels.length), glow: sprite.glow ? new Uint32Array(sprite.glow) : null };
  for (let index = 0; index < sprite.pixels.length; index++) {
    const color = sprite.pixels[index];
    if (!color) continue;
    const [red2, green2, blue2, alpha] = channelsOf(color);
    copy.pixels[index] = recolor(red2, green2, blue2, luminance(red2, green2, blue2), alpha, index) ?? color;
  }
  if (copy.glow && glowRecolor) {
    for (let index = 0; index < copy.glow.length; index++) if (copy.glow[index]) copy.glow[index] = glowRecolor;
  }
  if (copy.glow && glowRecolor === 0) copy.glow = null;
  return copy;
}
var byLuminance = (colors, low = 0.04, high = 0.8) => {
  const rampColors = colors.map(hex);
  return (red2, green2, blue2, light) => rampColors[Math.max(0, Math.min(rampColors.length - 1, Math.round((light - low) / (high - low) * (rampColors.length - 1))))];
};
var STONE_RAMPS = {
  sandstone: ["#3a1c12", "#6a3a22", "#9a5a32", "#c47e46", "#e2a462", "#f6cc8a"],
  obsidian: ["#08060a", "#141018", "#221a26", "#342836", "#4c3c4e", "#6a5668"],
  basalt: ["#0a080c", "#16121a", "#241e28", "#342c38", "#4a404e", "#62566a"],
  snowy: ["#141a2a", "#2a3448", "#46546e", "#8a9ab4", "#d6e4f2", "#ffffff"],
  marble: ["#2a2440", "#4a4466", "#77729a", "#a8a4c8", "#d6d4ec", "#ffffff"],
  ice: ["#0e2a44", "#1e4e74", "#3a7eac", "#7ab8e0", "#c4e8fa", "#ffffff"]
};
var CRYSTAL_STYLES = {
  magma: { ramp: ["#2a0606", "#7a1a08", "#d04a12", "#ff9a2a", "#ffe28a"], glow: rgb(70, 22, 4), light: "#ff7a2a" },
  ice: { ramp: ["#0c2a44", "#1e5a86", "#4aa8e0", "#a8e8ff", "#ffffff"], glow: rgb(14, 50, 70), light: "#7ae8ff" },
  sky: { ramp: ["#241650", "#4a3aa8", "#8a84ff", "#c8d0ff", "#ffffff"], glow: rgb(30, 26, 70), light: "#a8a0ff" }
};
var CRYSTAL_LIGHT_COLORS = Object.fromEntries(Object.entries(CRYSTAL_STYLES).map(([style, value]) => [style, value.light]));
function createCactusSprite(seed2) {
  const random = createRandom(seed2);
  const width2 = 24, height2 = 40;
  const sprite = createSprite(width2, height2, 12, 38);
  const greens = ["#1e3a22", "#2a5a30", "#3e7a3a", "#5a9a48", "#86c060"].map(hex);
  const spine = hex("#f4e8b0");
  const trunkHeight = random.range(24, 32);
  const drawColumn = (centerX, bottom, top, halfWidth) => {
    for (let y = Math.round(top); y <= Math.round(bottom); y++) {
      const rounding = y - top < halfWidth ? Math.sqrt(Math.max(0, 1 - ((halfWidth - (y - top)) / halfWidth) ** 2)) : 1;
      const span = halfWidth * rounding;
      for (let x = Math.round(centerX - span); x <= Math.round(centerX + span); x++) {
        const across = (x - centerX) / Math.max(1, span);
        let shade = across < -0.35 ? 3 : across > 0.45 ? 1 : 2;
        if (Math.abs(across) < 0.12) shade += 1;
        if (x >= 0 && x < width2 && y >= 0 && y < height2) sprite.pixels[y * width2 + x] = greens[Math.max(0, Math.min(4, shade))];
      }
    }
  };
  drawColumn(12, 37, 37 - trunkHeight, 3.6);
  for (const side of [-1, 1]) {
    if (!random.chance(0.8)) continue;
    const armY = 37 - trunkHeight * random.range(0.35, 0.6), armX = 12 + side * 6.5, armTop = armY - random.range(7, 12);
    for (let x = Math.min(12, armX); x <= Math.max(12, armX); x++) for (let y = Math.round(armY - 1.5); y <= Math.round(armY + 1.5); y++) {
      if (x >= 0 && x < width2) sprite.pixels[y * width2 + Math.round(x)] = greens[y < armY ? 3 : 1];
    }
    drawColumn(armX, armY + 1, armTop, 2.4);
  }
  for (let index = 0; index < 14; index++) {
    const x = random.integer(5, 19), y = random.integer(6, 36);
    if (sprite.pixels[y * width2 + x] && pixelNoise(x, y, seed2) < 0.6) sprite.pixels[y * width2 + x] = spine;
  }
  if (random.chance(0.4)) for (const [x, y] of [[12, 36 - trunkHeight], [11, 37 - trunkHeight], [13, 37 - trunkHeight]]) sprite.pixels[y * width2 + x] = hex("#ff7ab8");
  addOutline(sprite, hex("#0e1a10"));
  return sprite;
}
function createBareTreeSprite(seed2, style = "dead") {
  const random = createRandom(seed2);
  const width2 = 36, height2 = 50;
  const sprite = createSprite(width2, height2, 18, 47);
  const palettes = {
    dead: { bark: ["#3a2418", "#5a3a26", "#7e5a3a", "#a88660"], tip: null, ember: false },
    charred: { bark: ["#0c0808", "#1a1212", "#2a1e1c", "#3e2c28"], tip: null, ember: true },
    frosted: { bark: ["#2a2430", "#3e3644", "#584e5e", "#76707e"], tip: ["#d6e8f6", "#ffffff"], ember: false }
  };
  const palette = palettes[style] ?? palettes.dead;
  const bark = palette.bark.map(hex);
  const drawBranch = (startX, startY, angle, length, thickness, depth) => {
    const steps = Math.ceil(length * 2);
    let x = startX, y = startY;
    for (let step = 0; step < steps; step++) {
      x += Math.cos(angle) * 0.5;
      y += Math.sin(angle) * 0.5;
      const radius = thickness * (1 - step / steps * 0.6);
      for (let offsetY = -radius; offsetY <= radius; offsetY += 0.5) for (let offsetX = -radius; offsetX <= radius; offsetX += 0.5) {
        if (offsetX * offsetX + offsetY * offsetY > radius * radius + 0.2) continue;
        const pixelX = Math.round(x + offsetX), pixelY = Math.round(y + offsetY);
        if (pixelX < 0 || pixelY < 0 || pixelX >= width2 || pixelY >= height2) continue;
        sprite.pixels[pixelY * width2 + pixelX] = bark[offsetX < -radius * 0.3 ? 3 : offsetX > radius * 0.3 ? 0 : depth > 1 ? 1 : 2];
      }
    }
    if (palette.tip && depth >= 2) {
      const pixelX = Math.round(x), pixelY = Math.round(y - 1);
      if (pixelX >= 0 && pixelY >= 0 && pixelX < width2 && pixelY < height2) sprite.pixels[pixelY * width2 + pixelX] = hex(palette.tip[1]);
    }
    if (depth >= 3) return;
    const children = depth === 0 ? 3 : 2;
    for (let child = 0; child < children; child++) {
      drawBranch(x, y, angle + random.range(-0.85, 0.85), length * random.range(0.45, 0.7), Math.max(0.6, thickness * 0.6), depth + 1);
    }
  };
  drawBranch(18, 46, -Math.PI / 2 + random.range(-0.15, 0.15), random.range(16, 22), 2.6, 0);
  if (palette.tip) {
    for (let index = 0; index < sprite.pixels.length; index++) {
      const y = Math.floor(index / width2);
      if (sprite.pixels[index] && y < 30 && index >= width2 && !sprite.pixels[index - width2] && pixelNoise(index % width2, y, seed2) < 0.7) sprite.pixels[index - width2] = hex(palette.tip[0]);
    }
  }
  if (palette.ember) {
    sprite.glow = new Uint32Array(width2 * height2);
    for (let index = 0; index < 10; index++) {
      const x = random.integer(8, 28), y = random.integer(18, 46), pixel = y * width2 + x;
      if (!sprite.pixels[pixel]) continue;
      sprite.pixels[pixel] = hex(random.chance(0.5) ? "#ff8a2a" : "#ffc04a");
      sprite.glow[pixel] = rgb(90, 30, 4);
    }
  }
  addOutline(sprite, hex(style === "frosted" ? "#141a26" : "#0e0808"));
  return sprite;
}
function createPalmSprite(seed2) {
  const random = createRandom(seed2);
  const width2 = 46, height2 = 60;
  const sprite = createSprite(width2, height2, 23, 57);
  const trunk = ["#4a2e1a", "#6e4a2a", "#94683a", "#b88a52"].map(hex);
  const leaves = ["#14381e", "#1e5a2a", "#2e7a34", "#4e9e40", "#86c25a"].map(hex);
  const lean = random.range(-0.35, 0.35);
  let topX = 23, topY2 = 22;
  for (let step = 0; step <= 35; step++) {
    const y = 56 - step, x = 23 + Math.sin(step / 35 * 1.2) * lean * 14;
    for (let offset = -2; offset <= 2; offset++) {
      const pixelX = Math.round(x + offset);
      if (pixelX < 0 || pixelX >= width2) continue;
      sprite.pixels[y * width2 + pixelX] = trunk[step % 4 === 0 ? 0 : offset < 0 ? 3 : offset > 0 ? 1 : 2];
    }
    topX = x;
    topY2 = y;
  }
  const frondAngles = [-2.8, -2.2, -1.6, -1, -0.4, 0.2, -3.4];
  for (const baseAngle of frondAngles) {
    const angle = baseAngle + random.range(-0.15, 0.15), length = random.range(14, 19);
    for (let along2 = 0; along2 < length; along2 += 0.5) {
      const droop = (along2 / length) ** 2 * 7;
      const x = topX + Math.cos(angle) * along2, y = topY2 + Math.sin(angle) * along2 * 0.6 + droop;
      const halfWidth = 2.6 * Math.sin(along2 / length * Math.PI);
      for (let across = -halfWidth; across <= halfWidth; across += 0.5) {
        const pixelX = Math.round(x + -Math.sin(angle) * across * 0.4), pixelY = Math.round(y + across * 0.5);
        if (pixelX < 0 || pixelY < 0 || pixelX >= width2 || pixelY >= height2) continue;
        sprite.pixels[pixelY * width2 + pixelX] = leaves[Math.max(0, Math.min(4, Math.round(2 + (across < 0 ? 1.4 : -0.6) + (along2 > length * 0.7 ? -0.5 : 0))))];
      }
    }
  }
  for (const [x, y] of [[0, 1], [-2, 2], [2, 2]]) {
    const pixelX = Math.round(topX + x), pixelY = Math.round(topY2 + y);
    sprite.pixels[pixelY * width2 + pixelX] = hex("#5a3418");
  }
  addOutline(sprite, hex("#0e1a10"));
  sprite.swayRows = 22;
  sprite.swayAmount = 1.2;
  return sprite;
}
function createBonesSprite(seed2) {
  const random = createRandom(seed2);
  const width2 = 14, height2 = 7;
  const sprite = createSprite(width2, height2, 7, 5);
  const bone = ["#9a8a6a", "#d8ccaa", "#f6eed6"].map(hex);
  const skull2 = random.chance(0.4);
  if (skull2) {
    for (let y = 1; y <= 5; y++) for (let x = 4; x <= 9; x++) {
      if ((x - 6.5) ** 2 / 7 + (y - 3) ** 2 / 5 > 1) continue;
      sprite.pixels[y * width2 + x] = bone[y < 3 ? 2 : 1];
    }
    sprite.pixels[3 * width2 + 5] = sprite.pixels[3 * width2 + 8] = hex("#2a2018");
  } else {
    for (let index = 0; index < 2; index++) {
      const y = random.integer(2, 4), startX = random.integer(1, 4), length = random.integer(6, 9);
      for (let x = startX; x < startX + length && x < width2; x++) sprite.pixels[y * width2 + x] = bone[x === startX || x === startX + length - 1 ? 2 : 1];
      sprite.pixels[(y - 1) * width2 + startX] = sprite.pixels[(y - 1) * width2 + Math.min(width2 - 1, startX + length - 1)] = bone[2];
    }
  }
  addOutline(sprite, hex("#2a2018"));
  return sprite;
}
function createObstacleSprite(kind, style, seed2) {
  switch (kind) {
    case "tree":
      if (style === "palm") return createPalmSprite(seed2);
      if (style === "dead" || style === "charred" || style === "frosted") return createBareTreeSprite(seed2, style);
      return createTreeSprite(seed2);
    case "pine": {
      const pine = createPineSprite(seed2);
      if (style !== "snowy") return pine;
      return recolorSprite(pine, (red2, green2, blue2, light) => {
        if (green2 <= red2 || green2 <= blue2) return null;
        if (light > 0.42) return hex(light > 0.55 ? "#ffffff" : "#d4e6f4");
        return hex(light > 0.25 ? "#2a5a5e" : "#183a40");
      });
    }
    case "rock": {
      const rock5 = createRockSprite(seed2);
      return STONE_RAMPS[style] ? recolorSprite(rock5, byLuminance(STONE_RAMPS[style])) : rock5;
    }
    case "pillar": {
      const pillar = createPillarSprite(seed2);
      if (!STONE_RAMPS[style]) return pillar;
      const runeGlow = { sandstone: rgb(80, 50, 6), basalt: rgb(90, 30, 6), ice: rgb(30, 90, 130), marble: rgb(90, 70, 20) }[style];
      return recolorSprite(pillar, (red2, green2, blue2, light) => blue2 > red2 + 40 && light > 0.4 ? null : byLuminance(STONE_RAMPS[style])(red2, green2, blue2, light), runeGlow);
    }
    case "obelisk": {
      const obelisk = createObeliskSprite();
      if (!STONE_RAMPS[style]) return obelisk;
      const runeColors = { sandstone: "#ffc04a", basalt: "#ff8a3a", ice: "#bff4ff", marble: "#ffd88a" };
      const runeGlow = { sandstone: rgb(90, 60, 8), basalt: rgb(110, 36, 6), ice: rgb(40, 110, 150), marble: rgb(100, 80, 24) }[style];
      return recolorSprite(obelisk, (red2, green2, blue2, light) => blue2 > red2 + 40 && light > 0.35 ? hex(runeColors[style]) : byLuminance(STONE_RAMPS[style])(red2, green2, blue2, light), runeGlow);
    }
    case "crystal": {
      const crystal2 = createCrystalSprite(seed2, 1);
      const crystalStyle = CRYSTAL_STYLES[style];
      if (!crystalStyle) return crystal2;
      return recolorSprite(crystal2, (red2, green2, blue2, light) => Math.max(red2, green2, blue2) - Math.min(red2, green2, blue2) > 30 ? rampColor(crystalStyle.ramp.map(hex), Math.min(1, light * 1.25)) : null, crystalStyle.glow);
    }
    case "stump":
      return createStumpSprite();
    case "cactus":
      return createCactusSprite(seed2);
    default:
      return createRockSprite(seed2);
  }
}
function createDecorationSprite(kind, style, seed2) {
  switch (kind) {
    case "tuft": {
      const tuft = createGrassTuftSprite(seed2);
      const ramps = { dry: ["#5a3a1a", "#8a6a2a", "#c09a46", "#e0c070"], snow: ["#5a6a84", "#9aaac4", "#d6e2f0", "#ffffff"], ash: ["#1a1418", "#2e2628", "#4a3e3e", "#6a5a56"] };
      return ramps[style] ? recolorSprite(tuft, byLuminance(ramps[style], 0.1, 0.7)) : tuft;
    }
    case "stones": {
      const stones = createSmallStonesSprite(seed2);
      return STONE_RAMPS[style] ? recolorSprite(stones, byLuminance(STONE_RAMPS[style], 0.05, 0.6)) : stones;
    }
    case "smallCrystal": {
      const crystal2 = createCrystalSprite(seed2, 0.5);
      const crystalStyle = CRYSTAL_STYLES[style];
      if (!crystalStyle) return crystal2;
      return recolorSprite(crystal2, (red2, green2, blue2, light) => Math.max(red2, green2, blue2) - Math.min(red2, green2, blue2) > 30 ? rampColor(crystalStyle.ramp.map(hex), Math.min(1, light * 1.25)) : null, crystalStyle.glow);
    }
    case "bush": {
      const bush = createBushSprite(seed2);
      if (style !== "snowy") return bush;
      return recolorSprite(bush, (red2, green2, blue2, light) => green2 > red2 ? hex(light > 0.38 ? "#eef6ff" : light > 0.22 ? "#7a9ab0" : "#2a4250") : null);
    }
    case "flower":
      return createFlowerSprite(seed2);
    case "fern":
      return createFernSprite(seed2);
    case "mushroom":
      return createMushroomSprite(seed2);
    case "reeds":
      return createReedsSprite(seed2);
    case "bones":
      return createBonesSprite(seed2);
    default:
      return createGrassTuftSprite(seed2);
  }
}

// src/world/maps.js
var toRgb = (hexColor) => [parseInt(hexColor.slice(1, 3), 16), parseInt(hexColor.slice(3, 5), 16), parseInt(hexColor.slice(5, 7), 16)];
var ramp2 = (...colors) => colors.map(toRgb);
var fromCenter = (angle, distance) => ({ x: WORLD_CENTER_X + Math.cos(angle) * distance, y: WORLD_CENTER_Y + Math.sin(angle) * distance });
function meanderingRiver(seed2, angle, startDistance, endDistance, halfWidth) {
  const random = createRandom(seed2);
  const points = [];
  let currentAngle = angle;
  for (let distance = startDistance; distance <= endDistance; distance += 24) {
    points.push(fromCenter(currentAngle, distance));
    currentAngle += random.range(-0.16, 0.16);
  }
  return { shape: "river", points, halfWidth };
}
var arcana = {
  id: "arcana",
  name: "Ilha Arcana",
  biome: "Floresta",
  mechanicName: "Santu\xE1rio",
  mechanicText: "Fique na pra\xE7a do templo: l\xE1 a magia suprema carrega bem mais r\xE1pido.",
  accent: "#7ef0ff",
  shape: { type: "island", radius: 285, wobble: 34 },
  theme: {
    background: "#0a1430",
    regions: {
      plain: { ramp: ramp2("#21482f", "#2d6036", "#3a763c", "#4e8c44", "#6aa64c", "#8cbe58"), texture: "grass" },
      meadow: { ramp: ramp2("#2a5a34", "#3a7a3c", "#4f9444", "#6cae4e", "#90c85a", "#b4dc6c"), texture: "grass", flowers: ["#ffd84a", "#ff7ab8", "#e8f0ff", "#9ad0ff"] },
      forest: { ramp: ramp2("#142e26", "#1b3d2b", "#244e30", "#2f6236", "#3f763c", "#55904a"), texture: "grass", litter: ramp2("#5e3a24", "#8a5a2a", "#b07a34", "#7a4a2a"), clearing: ramp2("#3e2a24", "#55392c") },
      pines: { ramp: ramp2("#142e26", "#1b3d2b", "#244e30", "#2f6236", "#3f763c", "#55904a"), texture: "grass", litter: ramp2("#2c4a3a", "#3a5a40"), clearing: ramp2("#3e2a24", "#55392c") },
      rocky: { ramp: ramp2("#2a3a32", "#36493a", "#465a42", "#5a6e4c", "#728458", "#8e9a66"), texture: "grass", bareRock: ramp2("#3a3448", "#4e4860", "#665e7a", "#80789a") }
    },
    dirt: ramp2("#3e2a24", "#55392c", "#6e4c36", "#8a6444"),
    shore: ramp2("#8c7a58", "#a8966c", "#c4b282", "#ddd0a0"),
    plaza: ramp2("#2e2a40", "#3e3a52", "#524c6a", "#686184", "#827ba0", "#a49ec0"),
    plazaMoss: toRgb("#2d6036"),
    cobble: ramp2("#36324a", "#4a4560", "#5e5878", "#756e90", "#918aa8"),
    groove: toRgb("#1a1630"),
    cliff: ramp2("#1e1620", "#2e2028", "#432e30", "#5a3e36", "#755040", "#8e6448"),
    cliffTop: ramp2("#1b3d2b", "#2d6036", "#4e8c44"),
    cliffDepth: 16,
    sea: { kind: "water", ramp: ramp2("#0a1430", "#0e1c40", "#132854", "#1a3668", "#22467c", "#2e5a90"), islets: ramp2("#3a3448", "#4e4860", "#665e7a", "#80789a"), foam: ramp2("#7ab8d8", "#b8e4f4", "#eafaff") },
    pond: { water: ramp2("#0e2a3a", "#143a4a", "#1c4c5a", "#286068"), edge: ramp2("#2e2420", "#3e3028", "#524032"), lilies: true },
    foamColors: ["#eafaff", "#9fd6ee"],
    sparkleColors: ["#e8f8ff", "#6aa0d0"],
    runeColor: "#7ef0ff",
    runeLight: [20, 120, 150],
    lightColor: "#6ae8ff",
    ambientTint: [1, 1, 1],
    particles: "forest"
  },
  layout(seed2) {
    const pondCenter = fromCenter(2.75, 168);
    return {
      roads: [0.3, 1.9, 3.55, 5].map((angle, index) => ({ angle, length: 205 + index * 9, wobbleSeed: index * 17 + 3 })),
      regions: [
        { kind: "forest", ...fromCenter(-0.85, 178), radius: 92 },
        { kind: "pines", ...fromCenter(1.15, 182), radius: 86 },
        { kind: "rocky", ...fromCenter(4.15, 172), radius: 84 },
        { kind: "meadow", ...fromCenter(0.32, 168), radius: 78 },
        { kind: "meadow", ...fromCenter(2.2, 110), radius: 54 }
      ],
      features: [{ kind: "pond", shape: "blob", x: pondCenter.x, y: pondCenter.y, radiusX: 50, radiusY: 36, seedOffset: 50 }],
      seed: seed2
    };
  },
  obstacles: [
    { region: "forest", count: 10, spacing: 26, picks: [{ chance: 0.8, kind: "tree" }, { kind: "stump" }] },
    { region: "pines", count: 10, spacing: 26, picks: [{ chance: 0.85, kind: "pine" }, { kind: "rock" }] },
    { region: "rocky", count: 8, spacing: 28, picks: [{ chance: 0.5, kind: "crystal" }, { kind: "rock" }] },
    { region: "meadow", count: 2, spacing: 40, picks: [{ kind: "tree" }] },
    { region: "anywhere", count: 6, spacing: 44, picks: [{ chance: 0.35, kind: "tree" }, { chance: 0.25, kind: "pine" }, { chance: 0.25, kind: "rock" }, { kind: "stump" }] }
  ],
  decorations: [
    { kind: "tuft", count: 240, where: (weights) => (weights.rocky ?? 0) < 0.5 },
    { kind: "flower", count: 130, where: (weights, random) => (weights.meadow ?? 0) > 0.25 || random.chance(0.12) },
    { kind: "fern", count: 55, where: (weights) => (weights.forest ?? 0) > 0.2 || (weights.pines ?? 0) > 0.3 },
    { kind: "mushroom", count: 30, where: (weights) => (weights.forest ?? 0) > 0.3 },
    { kind: "bush", count: 26, where: (weights) => (weights.rocky ?? 0) < 0.3 },
    { kind: "stones", count: 45, where: (weights) => (weights.rocky ?? 0) > 0.25 },
    { kind: "smallCrystal", count: 12, where: (weights) => (weights.rocky ?? 0) > 0.45 }
  ],
  pondDecoration: "reeds",
  mechanics: { sanctuary: { extraUltimatePerSecond: 2.2 } }
};
var dunes = {
  id: "dunas",
  name: "Dunas Escaldantes",
  biome: "Deserto",
  mechanicName: "Areia movedi\xE7a e tempestade",
  mechanicText: "A areia movedi\xE7a deixa voc\xEA lento. De tempos em tempos uma tempestade de areia fecha a vis\xE3o de todo mundo.",
  accent: "#f0b04a",
  shape: { type: "island", radius: 285, wobble: 30 },
  theme: {
    background: "#6a3e22",
    regions: {
      plain: { ramp: ramp2("#a86a3a", "#bc7e44", "#cc9450", "#dcaa62", "#e8c07a", "#f4d698"), texture: "sand" },
      dunes: { ramp: ramp2("#b4723c", "#c88848", "#d89e56", "#e6b468", "#f0c880", "#fae0a4"), texture: "sand" },
      mesa: { ramp: ramp2("#6a3424", "#84422c", "#9a5434", "#b0683e", "#c47e4c", "#d6965e"), texture: "rock", bareRock: ramp2("#5a2a20", "#7a3a28", "#9a4e32", "#b8663e") },
      cracked: { ramp: ramp2("#8a5a3a", "#9e6c44", "#b07e50", "#c2925e", "#d2a46e", "#e0b67e"), texture: "clay" },
      oasis: { ramp: ramp2("#2a5a34", "#3a7a3c", "#4f9444", "#6cae4e", "#90c85a", "#b4dc6c"), texture: "grass" }
    },
    dirt: ramp2("#7a4a2c", "#8e5a34", "#a46c40", "#b88050"),
    shore: ramp2("#a06838", "#b47a42", "#c88e4e", "#dca460"),
    plaza: ramp2("#6a4430", "#84563a", "#9e6c46", "#b88456", "#d09e6a", "#e6b882"),
    plazaMoss: toRgb("#b07a40"),
    cobble: ramp2("#7a5034", "#946440", "#ae7a4e", "#c4905e", "#d8a670"),
    groove: toRgb("#4a2a1c"),
    cliff: ramp2("#3a1c14", "#52281a", "#6e3822", "#8a4a2c", "#a66038", "#c07844"),
    cliffTop: ramp2("#b4723c", "#cc9450", "#e6b468"),
    cliffDepth: 18,
    sea: { kind: "dunes", ramp: ramp2("#5a321c", "#6e3e22", "#844c2a", "#9a5c32", "#b06e3c", "#c48248") },
    pond: { water: ramp2("#0e3a4a", "#14525e", "#1c6a72", "#2a8484"), edge: ramp2("#5a4a2a", "#6e5c34", "#84703e"), lilies: false },
    foamColors: ["#ffe6b0", "#e8b870"],
    sparkleColors: ["#fff0c8", "#e0b070"],
    runeColor: "#ffc04a",
    runeLight: [150, 90, 10],
    lightColor: "#ffc060",
    ambientTint: [1.04, 0.98, 0.86],
    particles: "dust"
  },
  layout(seed2) {
    const random = createRandom(seed2 + 200);
    const oasis = fromCenter(2.6, 150);
    const quicksand = [];
    for (const [angle, distance] of [[0.95, 125], [3.6, 120], [4.9, 175], [5.9, 205], [1.75, 215], [2.95, 235]]) {
      const center = fromCenter(angle + random.range(-0.1, 0.1), distance);
      const radius = random.range(17, 24);
      quicksand.push({ kind: "quicksand", shape: "blob", x: center.x, y: center.y, radiusX: radius * 1.15, radiusY: radius, seedOffset: 300 + quicksand.length });
    }
    return {
      roads: [0.25, 2.1, 4.2].map((angle, index) => ({ angle, length: 190 + index * 14, wobbleSeed: index * 23 + 5 })),
      regions: [
        { kind: "dunes", ...fromCenter(0.4, 175), radius: 110 },
        { kind: "dunes", ...fromCenter(4.5, 170), radius: 105 },
        { kind: "mesa", ...fromCenter(-1.1, 185), radius: 82 },
        { kind: "cracked", ...fromCenter(1.45, 160), radius: 78 },
        { kind: "oasis", x: oasis.x, y: oasis.y, radius: 62 }
      ],
      features: [
        { kind: "pond", shape: "blob", x: oasis.x, y: oasis.y, radiusX: 34, radiusY: 25, seedOffset: 51 },
        ...quicksand
      ],
      seed: seed2
    };
  },
  obstacles: [
    { region: "dunes", count: 9, spacing: 30, picks: [{ chance: 0.65, kind: "cactus" }, { kind: "rock", style: "sandstone" }] },
    { region: "mesa", count: 8, spacing: 28, picks: [{ chance: 0.7, kind: "rock", style: "sandstone" }, { kind: "tree", style: "dead" }] },
    { region: "cracked", count: 5, spacing: 34, picks: [{ chance: 0.5, kind: "tree", style: "dead" }, { kind: "cactus" }] },
    { region: "oasis", count: 6, spacing: 20, picks: [{ chance: 0.8, kind: "tree", style: "palm" }, { kind: "rock", style: "sandstone" }] },
    { region: "anywhere", count: 6, spacing: 46, picks: [{ chance: 0.5, kind: "cactus" }, { chance: 0.3, kind: "rock", style: "sandstone" }, { kind: "pillar", style: "sandstone" }] }
  ],
  decorations: [
    { kind: "tuft", style: "dry", count: 110, where: (weights) => (weights.dunes ?? 0) < 0.6 },
    { kind: "stones", style: "sandstone", count: 70, where: () => true },
    { kind: "bones", count: 18, where: (weights) => (weights.cracked ?? 0) > 0.2 || (weights.dunes ?? 0) > 0.4 },
    { kind: "tuft", count: 45, where: (weights) => (weights.oasis ?? 0) > 0.35 },
    { kind: "flower", count: 14, where: (weights) => (weights.oasis ?? 0) > 0.4 }
  ],
  pondDecoration: "reeds",
  pillarStyle: "sandstone",
  obeliskStyle: "sandstone",
  mechanics: {
    quicksand: { speedMultiplier: 0.45 },
    sandstorm: { firstAt: 30, every: 42, warning: 4, duration: 12, visionMultiplier: 0.42 }
  }
};
var caldera = {
  id: "caldeira",
  name: "Caldeira",
  biome: "Vulc\xE3o",
  mechanicName: "Lava e erup\xE7\xF5es",
  mechanicText: "Rios de lava queimam quem pisa (use as pontes). O vulc\xE3o entra em erup\xE7\xE3o e joga rochas nos pontos marcados no ch\xE3o.",
  accent: "#ff6a2a",
  shape: { type: "island", radius: 280, wobble: 36 },
  theme: {
    background: "#2a0806",
    regions: {
      plain: { ramp: ramp2("#1e1a1e", "#2a2428", "#363034", "#443c40", "#544a4c", "#665a5a"), texture: "ash", embers: 6e-3 },
      ash: { ramp: ramp2("#26222a", "#322c34", "#3e3840", "#4c464c", "#5e565a", "#726a6a"), texture: "ash", embers: 4e-3 },
      basalt: { ramp: ramp2("#120e14", "#1c161e", "#28202a", "#342a36", "#423644", "#544456"), texture: "rock", bareRock: ramp2("#0e0a10", "#1a141c", "#2a2028", "#3a2e36") },
      scorched: { ramp: ramp2("#2a1210", "#3a1a14", "#4c2418", "#5e2e1c", "#723a22", "#88482a"), texture: "clay", embers: 0.012 },
      crystals: { ramp: ramp2("#1e1416", "#2a1c1e", "#382428", "#462e30", "#563a3a", "#684646"), texture: "ash", embers: 0.01 }
    },
    dirt: ramp2("#2a1e1e", "#3a2a28", "#4c3632", "#5e443c"),
    shore: ramp2("#141014", "#1e181c", "#2a2226", "#382e30"),
    plaza: ramp2("#141016", "#1e1820", "#2a222c", "#382e3a", "#4a3e4c", "#5e5060"),
    plazaMoss: toRgb("#5a2a1a"),
    cobble: ramp2("#1e1a22", "#2c2630", "#3a3240", "#4a4050", "#5c5062"),
    groove: toRgb("#0a0608"),
    cliff: ramp2("#0a0608", "#140c0e", "#201416", "#2e1c1e", "#3e2626", "#52302c"),
    cliffTop: ramp2("#26222a", "#3e3840", "#5e565a"),
    cliffDepth: 18,
    sea: { kind: "lava", ramp: ramp2("#5a0e06", "#8a1c08", "#b83010", "#e0541a", "#ff8a2a", "#ffc860") },
    lava: ramp2("#6a1006", "#a02008", "#d03e10", "#f06a1e", "#ffa034", "#ffe07a"),
    lavaCrust: ramp2("#1a0c0a", "#2a1210", "#3e1a14"),
    foamColors: ["#fff0a0", "#ffa040"],
    sparkleColors: ["#fff6c0", "#ff9a3a"],
    glowColors: ["#ffe890", "#ffb040"],
    runeColor: "#ff8a3a",
    runeLight: [160, 60, 10],
    lightColor: "#ff7a2a",
    ambientTint: [1, 0.8, 0.72],
    particles: "embers"
  },
  layout(seed2) {
    const rivers = [0.95, 2.95, 4.95].map((angle, index) => ({ kind: "lava", ...meanderingRiver(seed2 + index * 11, angle, 78, 320, 7), seedOffset: 400 + index }));
    const bridges = rivers.map((river) => {
      const point = river.points[Math.floor(river.points.length * 0.42)];
      return { x: point.x, y: point.y, radius: 12 };
    });
    return {
      roads: [0, 1.95, 3.95].map((angle, index) => ({ angle, length: 200 + index * 10, wobbleSeed: index * 29 + 7 })),
      regions: [
        { kind: "ash", ...fromCenter(0, 170), radius: 100 },
        { kind: "basalt", ...fromCenter(2, 180), radius: 88 },
        { kind: "scorched", ...fromCenter(4, 175), radius: 92 },
        { kind: "crystals", ...fromCenter(5.45, 190), radius: 70 },
        { kind: "crystals", ...fromCenter(1.45, 200), radius: 60 }
      ],
      features: [
        ...rivers,
        { kind: "lava", shape: "blob", ...fromCenter(3.45, 200), radiusX: 26, radiusY: 20, seedOffset: 410 },
        { kind: "lava", shape: "blob", ...fromCenter(5.95, 120), radiusX: 20, radiusY: 16, seedOffset: 411 }
      ],
      bridges,
      seed: seed2
    };
  },
  obstacles: [
    { region: "ash", count: 7, spacing: 30, picks: [{ chance: 0.5, kind: "tree", style: "charred" }, { kind: "rock", style: "obsidian" }] },
    { region: "basalt", count: 9, spacing: 28, picks: [{ chance: 0.75, kind: "rock", style: "obsidian" }, { kind: "pillar", style: "basalt" }] },
    { region: "scorched", count: 6, spacing: 32, picks: [{ chance: 0.6, kind: "tree", style: "charred" }, { kind: "rock", style: "obsidian" }] },
    { region: "crystals", count: 7, spacing: 26, picks: [{ chance: 0.75, kind: "crystal", style: "magma" }, { kind: "rock", style: "obsidian" }] },
    { region: "anywhere", count: 5, spacing: 46, picks: [{ chance: 0.5, kind: "rock", style: "obsidian" }, { kind: "tree", style: "charred" }] }
  ],
  decorations: [
    { kind: "stones", style: "obsidian", count: 110, where: () => true },
    { kind: "tuft", style: "ash", count: 60, where: (weights) => (weights.basalt ?? 0) < 0.4 },
    { kind: "smallCrystal", style: "magma", count: 22, where: (weights) => (weights.crystals ?? 0) > 0.3 },
    { kind: "bones", count: 8, where: (weights) => (weights.scorched ?? 0) > 0.3 }
  ],
  pillarStyle: "basalt",
  obeliskStyle: "basalt",
  mechanics: {
    lava: { damagePerTick: 11, tickSeconds: 0.5 },
    eruption: { firstAt: 24, every: 24, rocks: 7, warning: 1.7, radius: 30, damage: 55 }
  }
};
var tundra = {
  id: "tundra",
  name: "Tundra G\xE9lida",
  biome: "Gelo",
  mechanicName: "Gelo escorregadio",
  mechanicText: "Nos lagos congelados voc\xEA desliza e demora para frear. Use isso para fugir ou para dar o bote.",
  accent: "#9ae8ff",
  shape: { type: "island", radius: 285, wobble: 32 },
  theme: {
    background: "#0a1626",
    regions: {
      plain: { ramp: ramp2("#8a9ab8", "#a4b4cc", "#bccade", "#d2deec", "#e6eef8", "#f8fcff"), texture: "snow" },
      snowfield: { ramp: ramp2("#9aaac4", "#b2c0d6", "#c8d4e6", "#dce6f2", "#eef4fc", "#ffffff"), texture: "snow" },
      taiga: { ramp: ramp2("#5a6a84", "#6e7e98", "#8494ae", "#9caac2", "#b4c2d6", "#ccd8e8"), texture: "snow", litter: ramp2("#2a3a4a", "#34485a") },
      glacier: { ramp: ramp2("#6a8aaa", "#7e9cbc", "#94b0cc", "#aac4dc", "#c0d8ea", "#d8ecf8"), texture: "snow", bareRock: ramp2("#3a4a62", "#4a5c78", "#5e7290", "#7a8eaa") }
    },
    dirt: ramp2("#5a6a80", "#6e7e94", "#8494aa", "#9aaac0"),
    shore: ramp2("#7a8aa4", "#90a0b8", "#a8b6cc", "#c0cce0"),
    plaza: ramp2("#3a4660", "#4a5874", "#5e6e8a", "#7484a0", "#8e9cb6", "#aab8cc"),
    plazaMoss: toRgb("#e6eef8"),
    cobble: ramp2("#46546e", "#586884", "#6e7e9a", "#8696b0", "#a2b0c6"),
    groove: toRgb("#22283a"),
    cliff: ramp2("#141a2a", "#1e2638", "#2a344a", "#3a465e", "#4e5c76", "#66748e"),
    cliffTop: ramp2("#c8d4e6", "#eef4fc", "#ffffff"),
    cliffDepth: 16,
    sea: { kind: "ice", ramp: ramp2("#06101e", "#0a1828", "#0e2234", "#142e42", "#1c3c52", "#264a62"), islets: ramp2("#a8c8e0", "#c8e0f0", "#e4f2fc", "#ffffff"), foam: ramp2("#9ac0d8", "#cce4f2", "#f4fbff") },
    ice: ramp2("#6a9cc4", "#86b4d8", "#a2cae6", "#bedcf0", "#daeefa", "#f4fcff"),
    iceCrack: toRgb("#4a7aa4"),
    foamColors: ["#f4fbff", "#a8cce4"],
    sparkleColors: ["#ffffff", "#a8d8f0"],
    runeColor: "#9ae8ff",
    runeLight: [40, 110, 160],
    lightColor: "#8ae0ff",
    ambientTint: [0.92, 0.98, 1.08],
    particles: "snow"
  },
  layout(seed2) {
    const random = createRandom(seed2 + 500);
    const lake = fromCenter(2.75, 150);
    const patches = [[0.6, 170], [4.3, 160], [5.6, 230], [1.6, 235]].map(([angle, distance], index) => {
      const center = fromCenter(angle + random.range(-0.12, 0.12), distance);
      const radius = random.range(24, 32);
      return { kind: "ice", shape: "blob", x: center.x, y: center.y, radiusX: radius * 1.3, radiusY: radius, seedOffset: 520 + index };
    });
    return {
      roads: [0.15, 2, 4.5].map((angle, index) => ({ angle, length: 195 + index * 12, wobbleSeed: index * 31 + 11 })),
      regions: [
        { kind: "snowfield", ...fromCenter(0.6, 170), radius: 110 },
        { kind: "taiga", ...fromCenter(-1, 185), radius: 96 },
        { kind: "taiga", ...fromCenter(1.7, 200), radius: 70 },
        { kind: "glacier", ...fromCenter(4.2, 175), radius: 90 }
      ],
      features: [
        { kind: "ice", shape: "blob", x: lake.x, y: lake.y, radiusX: 76, radiusY: 56, seedOffset: 510 },
        ...patches
      ],
      seed: seed2
    };
  },
  obstacles: [
    { region: "taiga", count: 14, spacing: 24, picks: [{ chance: 0.85, kind: "pine", style: "snowy" }, { kind: "rock", style: "snowy" }] },
    { region: "glacier", count: 9, spacing: 28, picks: [{ chance: 0.6, kind: "crystal", style: "ice" }, { kind: "rock", style: "snowy" }] },
    { region: "snowfield", count: 5, spacing: 36, picks: [{ chance: 0.5, kind: "tree", style: "frosted" }, { kind: "rock", style: "snowy" }] },
    { region: "anywhere", count: 6, spacing: 46, picks: [{ chance: 0.4, kind: "pine", style: "snowy" }, { chance: 0.35, kind: "rock", style: "snowy" }, { kind: "crystal", style: "ice" }] }
  ],
  decorations: [
    { kind: "tuft", style: "snow", count: 120, where: () => true },
    { kind: "stones", style: "snowy", count: 50, where: (weights) => (weights.glacier ?? 0) > 0.2 || (weights.snowfield ?? 0) > 0.3 },
    { kind: "smallCrystal", style: "ice", count: 20, where: (weights) => (weights.glacier ?? 0) > 0.35 },
    { kind: "bush", style: "snowy", count: 18, where: (weights) => (weights.taiga ?? 0) > 0.3 }
  ],
  pillarStyle: "ice",
  obeliskStyle: "ice",
  mechanics: { ice: { grip: 1.7 } }
};
var SKY_ISLAND_ANGLES = [0.45, 0.45 + Math.PI / 2, 0.45 + Math.PI, 0.45 + Math.PI * 1.5];
var skyIslands = [
  { x: WORLD_CENTER_X, y: WORLD_CENTER_Y, radius: 118 },
  ...SKY_ISLAND_ANGLES.map((angle) => ({ ...fromCenter(angle, 218), radius: 74 }))
];
var sky = {
  id: "celestes",
  name: "Ru\xEDnas Celestes",
  biome: "C\xE9u",
  mechanicName: "Portais",
  mechanicText: "Ilhas flutuantes ligadas por pontes. Os portais levam voc\xEA direto para a ilha do outro lado.",
  accent: "#c08cff",
  shape: {
    type: "archipelago",
    wobble: 14,
    islands: skyIslands,
    // pontes: centro com cada ilha de fora
    bridges: [1, 2, 3, 4].map((index) => ({ from: 0, to: index, halfWidth: 9 }))
  },
  theme: {
    background: "#120a2e",
    regions: {
      plain: { ramp: ramp2("#2a5a4a", "#357058", "#428666", "#549c74", "#6cb284", "#8cc898"), texture: "grass" },
      meadow: { ramp: ramp2("#2e6a52", "#3a8060", "#4a9a6e", "#60b07c", "#7ec68e", "#a4dca4"), texture: "grass", flowers: ["#ffffff", "#c8a8ff", "#ffe08a", "#9ae8ff"] },
      ruins: { ramp: ramp2("#46406a", "#5a5482", "#706a9a", "#8a84b2", "#a8a2ca", "#c8c4e2"), texture: "marble" },
      moss: { ramp: ramp2("#2a5a5a", "#347070", "#428686", "#56a09a", "#70b8ae", "#94d0c4"), texture: "grass" }
    },
    dirt: ramp2("#4a3a5a", "#5a4a6a", "#6e5c7e", "#846e94"),
    shore: ramp2("#6a6488", "#827ca0", "#9c96b8", "#b8b2d0"),
    plaza: ramp2("#4a4466", "#5e587c", "#767094", "#908aac", "#aca8c8", "#cecae4"),
    plazaMoss: toRgb("#4a9a6e"),
    cobble: ramp2("#4a4466", "#5e587c", "#767094", "#908aac", "#aca8c8"),
    groove: toRgb("#241e3e"),
    cliff: ramp2("#120c24", "#1c1432", "#281e42", "#362a54", "#463868", "#58487c"),
    cliffTop: ramp2("#357058", "#549c74", "#8cc898"),
    cliffDepth: 34,
    bridge: ramp2("#3a2418", "#523424", "#6c4630", "#86583c", "#a06c48"),
    sea: { kind: "void", ramp: ramp2("#0c0626", "#140a34", "#1c1042", "#261650", "#321e60", "#40287a") },
    foamColors: ["#ffffff", "#c8b8ff"],
    sparkleColors: ["#ffffff", "#a890ff"],
    runeColor: "#ffd88a",
    runeLight: [150, 110, 30],
    lightColor: "#ffd890",
    ambientTint: [0.96, 0.94, 1.06],
    particles: "sky"
  },
  layout(seed2) {
    return {
      roads: [],
      regions: [
        { kind: "ruins", x: WORLD_CENTER_X, y: WORLD_CENTER_Y, radius: 96 },
        { kind: "meadow", ...skyIslands[1], radius: 70 },
        { kind: "moss", ...skyIslands[2], radius: 70 },
        { kind: "meadow", ...skyIslands[3], radius: 70 },
        { kind: "moss", ...skyIslands[4], radius: 70 }
      ],
      features: [],
      // portais nas ilhas de fora: cada um leva à ilha do lado oposto
      portals: [1, 2, 3, 4].map((islandIndex) => {
        const island = skyIslands[islandIndex];
        const outward = Math.atan2(island.y - WORLD_CENTER_Y, island.x - WORLD_CENTER_X);
        const position = { x: island.x + Math.cos(outward + 0.9) * 34, y: island.y + Math.sin(outward + 0.9) * 34 };
        return { ...position, islandIndex, link: (islandIndex - 1 + 2) % 4 + 1, color: islandIndex % 2 ? "#7ef0ff" : "#ff8ae8" };
      }),
      zoneSpread: 30,
      seed: seed2
    };
  },
  obstacles: [
    { region: "ruins", count: 9, spacing: 26, picks: [{ chance: 0.55, kind: "pillar", style: "marble" }, { chance: 0.25, kind: "rock", style: "marble" }, { kind: "crystal", style: "sky" }] },
    { region: "meadow", count: 4, spacing: 24, picks: [{ chance: 0.5, kind: "tree" }, { chance: 0.25, kind: "crystal", style: "sky" }, { kind: "pillar", style: "marble" }] },
    { region: "moss", count: 4, spacing: 24, picks: [{ chance: 0.4, kind: "pine" }, { chance: 0.3, kind: "rock", style: "marble" }, { kind: "crystal", style: "sky" }] }
  ],
  decorations: [
    { kind: "tuft", count: 110, where: (weights) => (weights.ruins ?? 0) < 0.5 },
    { kind: "flower", count: 70, where: (weights) => (weights.meadow ?? 0) > 0.2 },
    { kind: "fern", count: 22, where: (weights) => (weights.moss ?? 0) > 0.3 },
    { kind: "smallCrystal", style: "sky", count: 16, where: () => true },
    { kind: "stones", style: "marble", count: 30, where: (weights) => (weights.ruins ?? 0) > 0.3 }
  ],
  pillarStyle: "marble",
  obeliskStyle: "marble",
  plazaPillars: 6,
  mechanics: { portals: { cooldownSeconds: 1.6, radius: 9 } }
};
var MAPS = { arcana, dunas: dunes, caldeira: caldera, tundra, celestes: sky };
var MAP_ORDER = ["arcana", "dunas", "caldeira", "tundra", "celestes"];
var DEFAULT_MAP_ID = "arcana";
function pickMapId(choice, random = Math.random) {
  if (choice && MAPS[choice]) return choice;
  return MAP_ORDER[Math.floor(random() * MAP_ORDER.length)];
}

// src/world/island.js
var ROAD_HALF_WIDTH = 7;
var RUNE_RING_RADIUS = 34;
var NON_BLOCKING_KINDS = /* @__PURE__ */ new Set(["tree", "pine", "stump"]);
var OBSTACLE_RADII = { tree: 4, pine: 4, stump: 4, rock: 7, crystal: 6, pillar: 5, obelisk: 8, cactus: 4 };
function polar(worldX, worldY) {
  const deltaX = worldX - WORLD_CENTER_X, deltaY = worldY - WORLD_CENTER_Y;
  return { distance: Math.hypot(deltaX, deltaY), angle: Math.atan2(deltaY, deltaX) };
}
var angleDifference = (first, second) => Math.atan2(Math.sin(first - second), Math.cos(first - second));
function roundIslandDistance(worldX, worldY, island, wobble, seed2) {
  const deltaX = worldX - island.x, deltaY = worldY - island.y;
  const angle = Math.atan2(deltaY, deltaX);
  const edge = (valueNoise(Math.cos(angle) * 3 + 10 + island.x * 0.01, Math.sin(angle) * 3 + 10, seed2) - 0.5) * wobble + (valueNoise(Math.cos(angle) * 9 + 40, Math.sin(angle) * 9 + 40 + island.y * 0.01, seed2) - 0.5) * wobble * 0.24;
  return island.radius + edge - Math.hypot(deltaX, deltaY);
}
function segmentDistance(worldX, worldY, startX, startY, endX, endY) {
  const deltaX = endX - startX, deltaY = endY - startY, lengthSquared = deltaX * deltaX + deltaY * deltaY || 1e-9;
  const along2 = Math.max(0, Math.min(1, ((worldX - startX) * deltaX + (worldY - startY) * deltaY) / lengthSquared));
  return { distance: Math.hypot(worldX - (startX + deltaX * along2), worldY - (startY + deltaY * along2)), along: along2 };
}
function createLandDistance(shape2, seed2) {
  if (shape2.type === "archipelago") {
    const islands = shape2.islands, bridges = shape2.bridges ?? [];
    return (worldX, worldY) => {
      let best = -Infinity;
      for (const island2 of islands) best = Math.max(best, roundIslandDistance(worldX, worldY, island2, shape2.wobble, seed2));
      for (const bridge of bridges) {
        const from = islands[bridge.from], to = islands[bridge.to];
        best = Math.max(best, bridge.halfWidth - segmentDistance(worldX, worldY, from.x, from.y, to.x, to.y).distance);
      }
      return best;
    };
  }
  const island = { x: WORLD_CENTER_X, y: WORLD_CENTER_Y, radius: shape2.radius };
  return (worldX, worldY) => roundIslandDistance(worldX, worldY, island, shape2.wobble, seed2);
}
function isOnBridge(shape2, worldX, worldY) {
  if (shape2.type !== "archipelago") return false;
  for (const bridge of shape2.bridges ?? []) {
    const from = shape2.islands[bridge.from], to = shape2.islands[bridge.to];
    const { distance, along: along2 } = segmentDistance(worldX, worldY, from.x, from.y, to.x, to.y);
    if (distance < bridge.halfWidth && along2 > 0.05 && along2 < 0.95) {
      const insideIsland = shape2.islands.some((island) => Math.hypot(worldX - island.x, worldY - island.y) < island.radius - 6);
      if (!insideIsland) return { bridge, along: along2, lateral: distance };
    }
  }
  return false;
}
function featureDistance(feature, worldX, worldY, seed2) {
  if (feature.shape === "river") {
    let best = Infinity, bestAlong = 0;
    for (let index = 0; index < feature.points.length - 1; index++) {
      const start = feature.points[index], end = feature.points[index + 1];
      const { distance, along: along2 } = segmentDistance(worldX, worldY, start.x, start.y, end.x, end.y);
      if (distance < best) {
        best = distance;
        bestAlong = index + along2;
      }
    }
    const wobble2 = (valueNoise(bestAlong * 0.9, 3, seed2 + feature.seedOffset) - 0.5) * feature.halfWidth * 0.7;
    return best - (feature.halfWidth + wobble2);
  }
  const deltaX = (worldX - feature.x) / feature.radiusX, deltaY = (worldY - feature.y) / feature.radiusY;
  const angle = Math.atan2(deltaY, deltaX);
  const wobble = 1 + (valueNoise(Math.cos(angle) * 2.5 + 5, Math.sin(angle) * 2.5 + 5, seed2 + feature.seedOffset) - 0.5) * 0.35;
  return (Math.hypot(deltaX, deltaY) - wobble) * Math.min(feature.radiusX, feature.radiusY);
}
function roadInfo(layout, worldX, worldY) {
  const { distance, angle } = polar(worldX, worldY);
  let best = { lateral: Infinity, along: 0, road: null };
  if (distance < PLAZA_RADIUS - 2) return best;
  for (const road of layout.roads) {
    if (distance > road.length) continue;
    const wobble = (valueNoise(distance * 0.012, 0, road.wobbleSeed) - 0.5) * 0.5 * Math.min(1, (distance - PLAZA_RADIUS) / 60);
    const lateral = Math.abs(angleDifference(angle, road.angle + wobble)) * distance;
    if (lateral < best.lateral) best = { lateral, along: distance, road };
  }
  return best;
}
function regionWeights(layout, worldX, worldY) {
  const weights = {};
  for (const region of layout.regions) {
    const distance = Math.hypot(worldX - region.x, worldY - region.y);
    const warped = distance + (valueNoise(worldX * 0.03, worldY * 0.03, layout.seed + 70) - 0.5) * 36;
    weights[region.kind] = Math.max(weights[region.kind] ?? 0, Math.max(0, 1 - warped / region.radius));
  }
  return weights;
}
function populate(island) {
  const { map, layout, seed: seed2 } = island;
  const random = createRandom(seed2 * 13 + 1);
  const obstacles = [], decorations = [];
  const isLand = (x, y, margin) => island.landDistance(x, y) > margin && island.blockingDistance(x, y) > margin && island.hazardDistance(x, y) > margin * 0.6;
  const clearOfObstacles = (x, y, spacing) => obstacles.every((other) => Math.hypot(other.x - x, other.y - y) > spacing + other.radius);
  const clearOfRoad = (x, y, margin) => roadInfo(layout, x, y).lateral > ROAD_HALF_WIDTH + margin && !isOnBridge(map.shape, x, y);
  const outsidePlaza = (x, y, margin) => polar(x, y).distance > PLAZA_RADIUS + margin;
  const clearOfPortals = (x, y) => (layout.portals ?? []).every((portal) => Math.hypot(portal.x - x, portal.y - y) > 22);
  const addObstacle = (kind, style, x, y) => {
    const obstacle = { kind, style, x, y, radius: OBSTACLE_RADII[kind] ?? 6, sprite: createObstacleSprite(kind, style, random.integer(1, 9999)), blocking: !NON_BLOCKING_KINDS.has(kind) };
    if (kind === "crystal") obstacle.lightColor = CRYSTAL_LIGHT_COLORS[style] ?? ((x + y) % 2 < 1 ? "#b070ff" : "#5ac0ff");
    if (kind === "obelisk" || kind === "pillar") obstacle.lightColor = map.theme.lightColor;
    obstacles.push(obstacle);
  };
  addObstacle("obelisk", map.obeliskStyle, WORLD_CENTER_X, WORLD_CENTER_Y);
  const pillarCount = map.plazaPillars ?? 6;
  for (let index = 0; index < pillarCount; index++) {
    const angle = index / pillarCount * Math.PI * 2 + 0.3 + 0.52;
    const position = { x: WORLD_CENTER_X + Math.cos(angle) * 66, y: WORLD_CENTER_Y + Math.sin(angle) * 66 };
    if (!clearOfRoad(position.x, position.y, 6) || island.landDistance(position.x, position.y) < 10) continue;
    addObstacle("pillar", map.pillarStyle, position.x, position.y);
  }
  const landRadius = map.shape.type === "archipelago" ? 300 : map.shape.radius - 30;
  for (const rule of map.obstacles) {
    const regions = rule.region === "anywhere" ? [{ x: WORLD_CENTER_X, y: WORLD_CENTER_Y, radius: landRadius }] : layout.regions.filter((region) => region.kind === rule.region);
    for (const region of regions) {
      for (let placed = 0, attempts = 0; placed < rule.count && attempts < rule.count * 80; attempts++) {
        const angle = random.range(0, Math.PI * 2), distance = Math.sqrt(random.next()) * region.radius;
        const x = region.x + Math.cos(angle) * distance, y = region.y + Math.sin(angle) * distance;
        if (!isLand(x, y, 20) || !clearOfRoad(x, y, 10) || !outsidePlaza(x, y, 40) || !clearOfObstacles(x, y, rule.spacing) || !clearOfPortals(x, y)) continue;
        let roll = random.next(), choice = rule.picks.at(-1);
        for (const candidate of rule.picks) {
          if (candidate.chance === void 0 || roll < candidate.chance) {
            choice = candidate;
            break;
          }
          roll -= candidate.chance;
        }
        addObstacle(choice.kind, choice.style, x, y);
        placed++;
      }
    }
  }
  const library = /* @__PURE__ */ new Map();
  const spriteFor = (kind, style) => {
    const key = `${kind}:${style ?? ""}`;
    if (!library.has(key)) library.set(key, Array.from({ length: 6 }, (unused, index) => createDecorationSprite(kind, style, index * 37 + 5)));
    return random.pick(library.get(key));
  };
  for (const rule of map.decorations) {
    for (let placed = 0, attempts = 0; placed < rule.count && attempts < rule.count * 30; attempts++) {
      const angle = random.range(0, Math.PI * 2), distance = Math.sqrt(random.next()) * 300;
      const x = WORLD_CENTER_X + Math.cos(angle) * distance, y = WORLD_CENTER_Y + Math.sin(angle) * distance;
      if (!isLand(x, y, 10) || !outsidePlaza(x, y, 4) || !clearOfRoad(x, y, 1) || !clearOfObstacles(x, y, 5) || !clearOfPortals(x, y)) continue;
      if (!rule.where(regionWeights(layout, x, y), random)) continue;
      decorations.push({ kind: rule.kind, x, y, sprite: spriteFor(rule.kind, rule.style) });
      placed++;
    }
  }
  if (map.pondDecoration) {
    for (const pond of layout.features.filter((feature) => feature.kind === "pond")) {
      for (let index = 0; index < 26; index++) {
        const angle = random.range(0, Math.PI * 2);
        const x = pond.x + Math.cos(angle) * pond.radiusX * random.range(1.02, 1.18), y = pond.y + Math.sin(angle) * pond.radiusY * random.range(1.02, 1.18);
        const distance = featureDistance(pond, x, y, seed2);
        if (distance < 1 || distance > 8 || !clearOfObstacles(x, y, 4)) continue;
        decorations.push({ kind: map.pondDecoration, x, y, sprite: spriteFor(map.pondDecoration) });
      }
    }
  }
  return { obstacles, decorations };
}
var islandCache = /* @__PURE__ */ new Map();
function getIsland(mapId = DEFAULT_MAP_ID, seed2 = 7) {
  const key = `${mapId}:${seed2}`;
  if (!islandCache.has(key)) islandCache.set(key, createIsland(mapId, seed2));
  return islandCache.get(key);
}
function createIsland(mapId, seed2) {
  const map = MAPS[mapId] ?? MAPS[DEFAULT_MAP_ID];
  const layout = map.layout(seed2);
  const landDistance = createLandDistance(map.shape, seed2);
  const blockingFeatures = layout.features.filter((feature) => feature.kind === "pond");
  const hazardFeatures = layout.features.filter((feature) => feature.kind !== "pond");
  const stoneBridges = layout.bridges ?? [];
  const island = {
    id: map.id,
    map,
    theme: map.theme,
    seed: seed2,
    layout,
    portals: layout.portals ?? [],
    landDistance,
    isOnLand: (worldX, worldY, margin = 0) => landDistance(worldX, worldY) > margin,
    /** Distância até a água que bloqueia (lagos); negativo = dentro. */
    blockingDistance: (worldX, worldY) => blockingFeatures.reduce((best, feature) => Math.min(best, featureDistance(feature, worldX, worldY, seed2)), Infinity),
    isInPond: (worldX, worldY, margin = 0) => blockingFeatures.some((feature) => featureDistance(feature, worldX, worldY, seed2) < margin),
    hazardDistance: (worldX, worldY) => hazardFeatures.reduce((best, feature) => Math.min(best, featureDistance(feature, worldX, worldY, seed2)), Infinity),
    /** Terreno especial embaixo do ponto: "lava", "ice", "quicksand" ou null. */
    terrainAt(worldX, worldY) {
      for (const feature of hazardFeatures) {
        if (featureDistance(feature, worldX, worldY, seed2) >= 0) continue;
        if (feature.kind === "lava") {
          if (stoneBridges.some((stoneBridge) => Math.hypot(worldX - stoneBridge.x, worldY - stoneBridge.y) < stoneBridge.radius)) return null;
          if (roadInfo(layout, worldX, worldY).lateral < ROAD_HALF_WIDTH) return null;
        }
        return feature.kind;
      }
      return null;
    }
  };
  if (map.shape.type === "archipelago") {
    const islands = map.shape.islands;
    island.islandIndexAt = (worldX, worldY) => {
      let best = 0, bestDistance = Infinity;
      islands.forEach((candidate, index) => {
        const distance = Math.hypot(worldX - candidate.x, worldY - candidate.y) - candidate.radius;
        if (distance < bestDistance) {
          bestDistance = distance;
          best = index;
        }
      });
      return best;
    };
  }
  const { obstacles, decorations } = populate(island);
  decorations.sort((first, second) => first.x + first.y - (second.x + second.y));
  const runePixels = [];
  const ellipseRadiusX = RUNE_RING_RADIUS * Math.SQRT2, ellipseRadiusY = RUNE_RING_RADIUS / Math.SQRT2;
  const centerScreen = worldToScreen(WORLD_CENTER_X, WORLD_CENTER_Y);
  for (let step = 0; step < 220; step++) {
    const angle = step / 220 * Math.PI * 2;
    if (Math.sin(angle * 12) < -0.25) continue;
    runePixels.push(Math.round(centerScreen.x + Math.cos(angle) * ellipseRadiusX), Math.round(centerScreen.y + Math.sin(angle) * ellipseRadiusY), angle);
  }
  const lightSpots = [];
  for (const feature of hazardFeatures.filter((candidate) => candidate.kind === "lava")) {
    const points = feature.shape === "river" ? feature.points.filter((unused, index) => index % 2 === 0) : [{ x: feature.x, y: feature.y }];
    for (const point of points) if (landDistance(point.x, point.y) > 0) lightSpots.push({ x: point.x, y: point.y, color: "#ff6a1a", radius: 90, strength: 0.6 });
  }
  for (const portal of island.portals) lightSpots.push({ x: portal.x, y: portal.y, color: portal.color, radius: 70, strength: 0.8 });
  Object.assign(island, { obstacles, decorations, runePixels, lightSpots, center: centerScreen });
  return island;
}

// src/world/mechanics.js
var SANCTUARY_HINT = "Santu\xE1rio: aqui a sua magia suprema carrega mais r\xE1pido!";
var MapMechanics = class {
  constructor(match) {
    this.match = match;
    this.island = match.island;
    this.config = match.island.map.mechanics ?? {};
    this.weather = { kind: null, intensity: 0 };
    const sandstorm = this.config.sandstorm;
    this.nextSandstormAt = sandstorm ? sandstorm.firstAt : Infinity;
    this.sandstormEndsAt = -Infinity;
    this.sandstormWarned = false;
    this.nextEruptionAt = this.config.eruption ? this.config.eruption.firstAt : Infinity;
    this.sanctuaryHintShown = false;
  }
  terrainUnder(fighter) {
    return this.island.terrainAt(fighter.x, fighter.y);
  }
  /** Multiplicador da velocidade pelo terreno (areia movediça). */
  speedMultiplier(fighter) {
    if (this.config.quicksand && this.terrainUnder(fighter) === "quicksand") return this.config.quicksand.speedMultiplier;
    return 1;
  }
  /** Aderência no gelo (menor = escorrega mais); null fora do gelo. */
  iceGrip(fighter) {
    if (!this.config.ice || this.terrainUnder(fighter) !== "ice") return null;
    return this.config.ice.grip;
  }
  /** Para os bots: lugar que vale a pena evitar. */
  isHazard(worldX, worldY) {
    const terrain = this.island.terrainAt(worldX, worldY);
    return terrain === "lava" || terrain === "quicksand";
  }
  /** Para os bots: quanto da visão sobra (a tempestade de areia encurta). */
  visionMultiplier() {
    if (this.weather.kind !== "sandstorm") return 1;
    return 1 - (1 - this.config.sandstorm.visionMultiplier) * this.weather.intensity;
  }
  /**
   * Para os bots no arquipélago: se o destino está em outra ilha, devolve o próximo ponto do
   * caminho (a ponta da ponte ou o portal). Na ilha única devolve o próprio destino.
   */
  waypoint(fighter, goalX, goalY) {
    const island = this.island;
    if (!island.islandIndexAt) return { x: goalX, y: goalY };
    const shape2 = island.map.shape;
    const from = island.islandIndexAt(fighter.x, fighter.y), to = island.islandIndexAt(goalX, goalY);
    if (from === to) return { x: goalX, y: goalY };
    const portal = island.portals.find((candidate) => candidate.islandIndex === from && island.portals[candidate.link - 1]?.islandIndex === to);
    if (portal) return { x: portal.x, y: portal.y };
    const next = from === 0 ? to : 0;
    const start = shape2.islands[from], end = shape2.islands[next];
    const directionX = end.x - start.x, directionY = end.y - start.y, length = Math.hypot(directionX, directionY) || 1;
    const entry = { x: start.x + directionX / length * (start.radius - 10), y: start.y + directionY / length * (start.radius - 10) };
    const exit = { x: end.x - directionX / length * (end.radius - 6), y: end.y - directionY / length * (end.radius - 6) };
    const lateral = Math.abs((fighter.x - start.x) * directionY - (fighter.y - start.y) * directionX) / length;
    const along2 = ((fighter.x - start.x) * directionX + (fighter.y - start.y) * directionY) / length;
    if (lateral < 6 && along2 > start.radius - 22) return exit;
    return entry;
  }
  update(deltaSeconds) {
    const match = this.match;
    if (match.state !== "playing") return;
    const time = match.time, config = this.config;
    if (config.sanctuary) {
      for (const fighter of match.aliveFighters) {
        if (Math.hypot(fighter.x - WORLD_CENTER_X, fighter.y - WORLD_CENTER_Y) > PLAZA_RADIUS) continue;
        match.addUltimateCharge(fighter, config.sanctuary.extraUltimatePerSecond * deltaSeconds);
        if (match.notifies(fighter) && !fighter.sanctuaryHintShown) {
          fighter.sanctuaryHintShown = true;
          match.listener({ type: "mapHint", text: SANCTUARY_HINT, fighter });
        }
      }
    }
    if (config.lava) {
      for (const fighter of match.aliveFighters) {
        if (fighter.dash || this.terrainUnder(fighter) !== "lava") continue;
        if (time - (fighter.lastLavaDamageAt ?? -Infinity) < config.lava.tickSeconds) continue;
        fighter.lastLavaDamageAt = time;
        match.damageFighter(fighter, config.lava.damagePerTick, null, { cause: "A lava" });
        match.effects.spawn("smallExplosion", { worldX: fighter.x, worldY: fighter.y, stopAfter: 0.3, scale: 0.5 });
      }
    }
    if (config.sandstorm) this.updateSandstorm(deltaSeconds);
    if (config.eruption && time >= this.nextEruptionAt) this.erupt();
    if (config.portals) this.updatePortals();
  }
  updateSandstorm(deltaSeconds) {
    const match = this.match, time = match.time, storm = this.config.sandstorm;
    if (!this.sandstormWarned && time >= this.nextSandstormAt - storm.warning) {
      this.sandstormWarned = true;
      match.listener({ type: "mapAlert", text: "Tempestade de areia chegando!" });
    }
    if (time >= this.nextSandstormAt) {
      this.sandstormEndsAt = time + storm.duration;
      this.nextSandstormAt = time + storm.duration + storm.every;
      this.sandstormWarned = false;
    }
    const active = time < this.sandstormEndsAt;
    const goal = active ? 1 : 0;
    this.weather.kind = "sandstorm";
    this.weather.intensity += (goal - this.weather.intensity) * Math.min(1, deltaSeconds * (active ? 0.9 : 0.6));
    if (this.weather.intensity < 0.01 && !active) this.weather.intensity = 0;
  }
  /** O vulcão joga rochas: parte em cima dos lutadores, parte em lugares sorteados da zona. */
  erupt() {
    const match = this.match, eruption = this.config.eruption, random = match.random;
    this.nextEruptionAt = match.time + eruption.every;
    match.listener({ type: "mapAlert", text: "O vulc\xE3o entrou em erup\xE7\xE3o!" });
    match.shakeCamera(4, 0.8);
    const points = [];
    const alive = match.aliveFighters;
    for (let index = 0; index < Math.min(3, alive.length); index++) {
      const target = random.pick(alive);
      points.push({ x: target.x + random.range(-14, 14), y: target.y + random.range(-14, 14) });
    }
    for (let attempt = 0; points.length < eruption.rocks && attempt < 40; attempt++) {
      const angle = random.range(0, Math.PI * 2), distance = Math.sqrt(random.next()) * Math.max(40, match.zone.radius * 0.85);
      const point = { x: match.zone.centerX + Math.cos(angle) * distance, y: match.zone.centerY + Math.sin(angle) * distance };
      if (this.island.isOnLand(point.x, point.y, 4)) points.push(point);
    }
    points.forEach((point, index) => {
      match.schedule(index * 0.22, () => {
        match.telegraph(point.x, point.y, eruption.radius, eruption.warning, "#ff5a1a", { source: "map" });
        match.schedule(eruption.warning - 0.62, () => match.effects.spawn("meteor", { worldX: point.x, worldY: point.y, stopAfter: 2.2 }));
        match.schedule(eruption.warning, () => {
          match.damageArea(point.x, point.y, eruption.radius, eruption.damage, null, { knockback: 26, cause: "O vulc\xE3o" });
          match.shakeCamera(4, 0.2);
        });
      });
    });
  }
  updatePortals() {
    const match = this.match, portals = this.island.portals, config = this.config.portals;
    for (const fighter of match.aliveFighters) {
      if (match.time < (fighter.portalReadyAt ?? 0) || fighter.dash) continue;
      const portal = portals.find((candidate) => Math.hypot(candidate.x - fighter.x, candidate.y - fighter.y) < config.radius);
      if (!portal) continue;
      const exitPortal = portals[portal.link - 1];
      const exitIsland = this.island.map.shape.islands[exitPortal.islandIndex];
      const towardCenterX = exitIsland.x - exitPortal.x, towardCenterY = exitIsland.y - exitPortal.y, length = Math.hypot(towardCenterX, towardCenterY) || 1;
      match.effects.spawn("blinkOut", { worldX: fighter.x, worldY: fighter.y });
      fighter.x = exitPortal.x + towardCenterX / length * 16;
      fighter.y = exitPortal.y + towardCenterY / length * 16;
      fighter.knockbackX = fighter.knockbackY = 0;
      fighter.slideVelocityX = fighter.slideVelocityY = 0;
      fighter.portalReadyAt = match.time + config.cooldownSeconds;
      match.effects.spawn("blinkIn", { worldX: fighter.x, worldY: fighter.y });
      if (match.notifies(fighter)) match.listener({ type: "portal", fighter });
    }
  }
};

// src/world/zone.js
var PHASES = [
  { waitSeconds: 18, shrinkSeconds: 20, radius: 210, damagePerSecond: 4 },
  { waitSeconds: 14, shrinkSeconds: 18, radius: 140, damagePerSecond: 6 },
  { waitSeconds: 12, shrinkSeconds: 16, radius: 80, damagePerSecond: 9 },
  { waitSeconds: 10, shrinkSeconds: 18, radius: 30, damagePerSecond: 13 },
  { waitSeconds: 8, shrinkSeconds: 20, radius: 0, damagePerSecond: 20 }
];
var Zone = class {
  constructor(random, { spread = 50 } = {}) {
    this.centerX = WORLD_CENTER_X + random.range(-spread, spread);
    this.centerY = WORLD_CENTER_Y + random.range(-spread, spread);
    this.radius = 360;
    this.startRadius = this.radius;
    this.phaseIndex = 0;
    this.phaseTime = 0;
    this.isShrinking = false;
  }
  get phase() {
    return PHASES[Math.min(this.phaseIndex, PHASES.length - 1)];
  }
  get damagePerSecond() {
    return this.phase.damagePerSecond;
  }
  /** Texto para o HUD. */
  status() {
    if (this.phaseIndex >= PHASES.length) return { text: "Zona final!", urgent: true };
    if (this.isShrinking) return { text: "A zona est\xE1 fechando!", urgent: true };
    return { text: `A zona fecha em ${Math.ceil(this.phase.waitSeconds - this.phaseTime)}s`, urgent: false };
  }
  update(deltaSeconds) {
    if (this.phaseIndex >= PHASES.length) return;
    this.phaseTime += deltaSeconds;
    const phase = this.phase;
    if (!this.isShrinking) {
      if (this.phaseTime >= phase.waitSeconds) {
        this.isShrinking = true;
        this.phaseTime = 0;
        this.startRadius = this.radius;
      }
      return;
    }
    const progress = Math.min(1, this.phaseTime / phase.shrinkSeconds);
    this.radius = this.startRadius + (phase.radius - this.startRadius) * progress;
    if (progress >= 1) {
      this.isShrinking = false;
      this.phaseTime = 0;
      this.phaseIndex++;
    }
  }
  contains(worldX, worldY, margin = 0) {
    return Math.hypot(worldX - this.centerX, worldY - this.centerY) <= this.radius - margin;
  }
};

// vendor/pixelfx/src/fx/fire/fireball.js
var fireball_exports = {};
__export(fireball_exports, {
  draw: () => draw,
  meta: () => meta
});

// vendor/pixelfx/src/fx/fire/_lib.js
function pnoise(x, period, seed2 = 0) {
  const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
  const a = rand(wrap(i, period), seed2), b = rand(wrap(i + 1, period), seed2);
  return (a + (b - a) * u) * 2 - 1;
}
function noiseFor(D9) {
  if (!D9) return (tt, rate, seed2 = 0, off = 0) => noise(tt * rate + off, seed2);
  return (tt, rate, seed2 = 0, off = 0) => {
    const P2 = Math.max(1, Math.round(rate * D9));
    return pnoise(tt / D9 * P2 + off, P2, seed2);
  };
}
function looped(t, D9, count, seed2, make, draw17) {
  for (let i = 0; i < count; i++) {
    const r = rng(seed2, i), born = r.next() * D9, q = make(r, i);
    for (let age = wrap(t - born, D9); age < q.life; age += D9) draw17(q, age, i);
  }
}
var hotFirst = (F) => [...F].reverse();
var LAYERS = [[1, 1, 6], [0.76, 0.86, 4], [0.54, 0.68, 2], [0.3, 0.42, 0]];
var BACK_LAYERS = [[1, 1, 7], [0.76, 0.86, 5], [0.54, 0.68, 3], [0.3, 0.42, 2]];
function flameTongue(p, x, y, h, w, sx, N7, n, H4, layers = LAYERS, jit = 0.5, wob = 1.1) {
  if (h < 1) return;
  for (const [lw, lh, ri] of layers) {
    const L5 = h * lh, c = H4[ri];
    for (let r = 0; r <= L5; r++) {
      const u = r / Math.max(1, L5);
      const half = w * lw * Math.pow(1 - u, 0.85) * Math.min(1, (r + 1.5) / 3.5) + N7(9, n, r * 0.45) * jit;
      if (half < 0.3) continue;
      const cx = x + sx * u * u * lh + N7(4, n + 7, r * 0.2) * u * wob, Y2 = Math.round(y - r);
      for (let px = Math.round(cx - half), x1 = Math.round(cx + half); px <= x1; px++) p.px(px, Y2, c);
    }
  }
}
function flameBlade(p, x, y, ux, uy, len2, w, bend2, N7, n, H4, layers = LAYERS, jit = 0.5, wob = 1.1) {
  if (len2 < 1) return;
  const nx = -uy, ny = ux;
  for (const [lw, lh, ri] of layers) {
    const L5 = len2 * lh, c = H4[ri];
    for (let r = 0; r <= L5; r += 0.5) {
      const u = r / Math.max(1, L5);
      const half = w * lw * Math.pow(1 - u, 0.85) * Math.min(1, (r + 1.5) / 3.5) + N7(9, n, r * 0.45) * jit;
      if (half < 0.3) continue;
      const off = bend2 * u * u * lh + N7(4, n + 7, r * 0.2) * u * wob, cx = x + ux * r + nx * off, cy = y + uy * r + ny * off;
      for (let q = -half; q <= half; q += 0.5) p.px(cx + nx * q, cy + ny * q, c);
    }
  }
}
function solid(p, x, y, r, c) {
  if (r < 0.6) return p.px(x, y, c);
  const cx = p.toX(x, y), cy = p.toY(x, y), r2 = r * r;
  for (let sy = Math.floor(cy - r); sy <= Math.ceil(cy + r); sy++) {
    const dy = sy + 0.5 - cy, s2 = r2 - dy * dy;
    if (s2 < 0) continue;
    const s = Math.sqrt(s2);
    for (let sx = Math.ceil(cx - s - 0.5); sx <= Math.floor(cx + s - 0.5); sx++) p.put(sx, sy, c, 1);
  }
}
function soft(p, x, y, r, c, a) {
  if (a <= 4e-3) return;
  if (r < 0.5) return p.blend(x, y, c, a);
  const cx = p.toX(x, y), cy = p.toY(x, y), r2 = r * r;
  for (let sy = Math.floor(cy - r); sy <= Math.ceil(cy + r); sy++) {
    const dy = sy + 0.5 - cy, s2 = r2 - dy * dy;
    if (s2 < 0) continue;
    const s = Math.sqrt(s2);
    for (let sx = Math.ceil(cx - s - 0.5); sx <= Math.floor(cx + s - 0.5); sx++) p.blendPx(sx, sy, c, a);
  }
}
function firePuff(p, x, y, k, size, frac2, H4, glowK = 0.18, tx = 0, ty = -1) {
  const age = 1 - k, n = H4.length, heat2 = Math.min(0.999, Math.pow(age, 0.62) + frac2 * 0.1);
  const idx = Math.min(n - 2, Math.floor(heat2 * (n - 1)));
  const r = size * (0.55 + 0.45 * Math.min(1, age * 7)) * (1 - age * 0.55), c = H4[idx];
  if (idx >= n - 2) return soft(p, x, y, r, c, Math.min(1, k * 3) * 0.85);
  solid(p, x, y, r, H4[Math.min(n - 1, idx + 2)]);
  if (r > 1.6 && ty > -0.99) solid(p, x + tx * r * 1.5, y + ty * r * 1.5, r * 0.3, H4[Math.min(n - 1, idx + 1)]);
  solid(p, x - r * 0.16, y - r * 0.22, r * 0.78, c);
  if (r > 1.6) solid(p, x + tx * r * 0.9, y + ty * r * 0.9, r * 0.42, c);
  if (idx <= 3 && r > 1.8) solid(p, x - r * 0.28, y - r * 0.34, r * 0.36, H4[Math.max(0, idx - 1)]);
  if (idx < 6) p.glow(x, y, r * 2.4 + 2, c, glowK * k);
}
var rampAt2 = (r, t) => r[Math.min(r.length - 1, Math.max(0, Math.floor(t * r.length)))];
function smokePuff(p, x, y, k, size, col = 0, big = false, aMul = 1) {
  const age = 1 - k;
  const r = size * (0.65 + Math.min(1, age * 2.5) * 0.45 + age * (big ? 0.5 : 0.4));
  const a = Math.min(1, age * 12) * Math.min(1, k * 2.4) * (big ? 0.7 : 0.58) * aMul;
  const c = col ? mix(col, rampAt2(SMOKE_RAMP, age), age) : rampAt2(SMOKE_RAMP, age * 1.05);
  soft(p, x, y, r, c, a * 0.45);
  soft(p, x + r * 0.05, y + r * 0.06, r * 0.74, c, a * 0.62);
  if (age < 0.5) soft(p, x - r * 0.22, y - r * 0.3, r * 0.5, mix(c, WHITE, 0.12), a * 0.4 * (1 - age * 2));
}
function ember(p, x, y, k, size, cols, ph) {
  if (k < 0.25 && Math.sin(ph) < 0) return;
  const c = k > 0.6 ? cols[0] : k > 0.3 ? cols[1] : cols[2];
  if (size >= 2) {
    const rim = k > 0.45 ? cols[2] : cols[3];
    p.px(x - 1, y, rim), p.px(x + 1, y, rim), p.px(x, y - 1, rim), p.px(x, y + 1, rim);
    p.px(x, y, c);
    p.glow(x, y, 8, c, 0.4 * k);
    return;
  }
  p.px(x, y, c);
  if (size > 1.4) p.px(x, y + 1, cols[3]);
  p.glow(x, y, 3 + size, c, 0.35 * k);
}
function spark(p, x, y, vx, vy, k, cols) {
  const sp = Math.hypot(vx, vy) || 1, ux = vx / sp, uy = vy / sp, len2 = Math.min(9, 1 + sp * 0.022);
  const head3 = k > 0.6 ? cols[0] : k > 0.3 ? cols[1] : cols[2];
  p.line(x - ux * len2, y - uy * len2, x - ux * len2 * 0.4, y - uy * len2 * 0.4, k > 0.5 ? head3 : cols[cols.length - 1]);
  p.line(x - ux * len2 * 0.45, y - uy * len2 * 0.45, x, y, head3);
  p.glow(x, y, 3, head3, 0.45 * k);
}
function along(x, v, a, k, t) {
  if (k <= 0) return [x + v * t + 0.5 * a * t * t, v + a * t];
  const e = Math.exp(-k * t), vt = a / k;
  return [x + vt * t + (v - vt) * (1 - e) / k, vt + (v - vt) * e];
}
function drift(x, y, vx, vy, t, ax, ay, kx, ky) {
  const X = along(x, vx, ax, kx, t), Y2 = along(y, vy, ay, ky, t);
  return [X[0], Y2[0], X[1], Y2[1]];
}
function floorLight(p, x, y, rx, ry, c, k) {
  if (k <= 4e-3 || rx < 1 || ry < 0.5) return;
  p.shade(x - rx, y - ry, x + rx, y + ry, (px, py, out) => {
    const dx = (px - x) / rx, dy = (py - y) / ry, d = dx * dx + dy * dy;
    if (d >= 1) return;
    const f = 1 - Math.sqrt(d);
    out.l = c;
    out.k = f * f * k;
  });
}
function simDraw(p, ps, H4, layer) {
  const all = ps.list, rest = [], fire = [];
  for (const q of all) (q.k === P.FIRE ? fire : rest).push(q);
  const puffs = (back) => {
    for (const q of fire) if (q.delay <= 0 && !!(q.flag & PF.BACK) === back) firePuff(p, q.x, q.y, q.life / q.max, q.size, q.seed % 1, H4);
  };
  ps.list = rest;
  if (layer !== "front") ps.draw(p, "back"), puffs(true);
  if (layer !== "back") puffs(false), ps.draw(p, "front");
  ps.list = all;
}
var SMOKE1 = hex("#5b5566");

// vendor/pixelfx/src/fx/fire/fireball.js
var meta = {
  name: "Fireball",
  desc: "A fireball flying right: a churning white-hot head with a corona of flame, a long torn tail of flame puffs cooling into smoke, embers shed behind.",
  tags: ["fire", "fireball", "projectile", "magic", "directional", "loop"],
  size: [136, 56],
  origin: [112, 28],
  duration: 1.2,
  loop: true,
  fps: 30,
  bg: "dark",
  options: {
    palette: ["#4a1712", "#8a1f17", "#c9281f", "#f2561d", "#ff8a2a", "#ffc23d", "#ffe26b", "#fff3a6", "#ffffff"],
    radius: 5,
    speed: 120,
    seed: 5
  }
};
var D = meta.duration;
var NL = noiseFor(D);
var SMOKE12 = hex("#5b5566");
var BODY = [[30, 4.2, 0], [23, 4.4, -1.6], [22, 4.4, 1.6], [15, 4.6, 0]];
var CORONA = [[-1.3, 6, 1.1], [-1.8, 8, 1.2], [-2.3, 7, 1.1], [1.3, 6, 1.1], [1.8, 8, 1.2], [2.3, 7, 1.1]];
function head(p, H4, t, R04, S, hx, hy) {
  const ph = t / D;
  p.shade(hx - R04 * 2.4, hy - R04 * 1.7, hx + R04 * 1.5, hy + R04 * 1.7, (x, y, out) => {
    x -= hx;
    y -= hy;
    const d = Math.hypot(x, y), th = Math.atan2(y, x), back = Math.max(0, -Math.cos(th)), a = th / TAU;
    const bump = 0.55 * pnoise(a * 9 + ph * 9, 9, S) + 0.35 * pnoise(a * 5 - ph * 10, 5, S + 1);
    const rim = R04 * (1 + 0.55 * back * back) + bump;
    if (d > rim) return;
    const swirl = pnoise(a * 5 - ph * 10 + d * 0.45, 5, S + 2);
    const h = 1 - d / rim + 0.26 * swirl + 0.1 * (1 - back);
    if (rim - d < 1 && back < 0.3) return h > 0.3 ? H4[3] : H4[5];
    return h > 0.74 ? H4[0] : h > 0.58 ? H4[1] : h > 0.42 ? H4[2] : h > 0.27 ? H4[4] : h > 0.13 ? H4[5] : H4[6];
  });
}
function draw(p, t, o) {
  const F = fit(o.palette, 9), H4 = hotFirst(F), S = o.seed, R04 = o.radius, V = o.speed;
  const N7 = (rate, seed2 = 0, off = 0) => NL(t, rate, seed2, off);
  const GLOW = mix(mix(H4[3], H4[4], 0.5), WHITE, 0.25), SMOKE2 = mix(SMOKE12, H4[6], 0.3), SPARKS = [H4[1], H4[2], H4[4], H4[5]], EMB = [H4[1], H4[2], H4[4], H4[6]];
  const hx = N7(3, S + 50) * 0.5, hy = N7(2.5, S + 51) * 0.7;
  const fire = [], smoke = [];
  looped(t, D, 130, S + 100, (r) => {
    const fl2 = r.range(0.22, 0.55), sm = r.chance(0.55), x = -r.range(2, 24);
    return { x, y: r.range(-1, 1) * (R04 - 0.1 * -x), v: V * r.range(0.3, 0.6), vy: r.range(-16, 16), fl: fl2, sm, sl: r.range(0.25, 0.45), s: r.range(1.3, 2.9), f: r.next() * 0.5 + 0.5 * (-x / 24), life: fl2 + (sm ? 0.45 : 0) };
  }, (q, age) => {
    const ta = Math.min(age, q.fl), [wx, y, wvx, vy] = drift(0, q.y, q.v, q.vy, ta, 0, -70, 4.5, 3);
    const x = q.x + wx - V * ta;
    if (age < q.fl) return fire.push([age, x, y, q]);
    if (!q.sm || age - q.fl > q.sl) return;
    const sa = age - q.fl, [sx, sy] = drift(x, y, wvx - V, vy * 0.6 - 6, sa, V * 2, -30, 2, 1.2);
    smoke.push([sa, sx, sy, q]);
  });
  for (const [sa, x, y, q] of smoke) smokePuff(p, x, y, 1 - sa / q.sl, q.s * 0.9, SMOKE2);
  fire.sort((a, b) => b[0] - a[0]);
  for (const [age, x, y, q] of fire) {
    const u = age / q.fl;
    firePuff(p, x, y, 1 - u, q.s * (1 + 1.3 * u), q.f, H4, 0.07, -0.86, -0.5);
  }
  BODY.forEach(([len2, w, dy], i) => {
    const n = (S * 5 + i) * 17, L5 = len2 * (0.82 + 0.25 * N7(4, n)) * (1 + 0.3 * Math.max(0, N7(2.4, n + 3)));
    flameBlade(p, hx + 1, hy + dy * 0.5, -1, dy * 0.02, L5, w * R04 / 5, N7(3, n + 5) * 3 + dy, N7, n, H4, LAYERS, 0.5, 1.1 + L5 * 0.05);
  });
  CORONA.forEach(([a, len2, w], i) => {
    const n = (S * 5 + i + 20) * 17, L5 = len2 * (0.7 + 0.4 * (0.5 + 0.5 * N7(6, n))), ox = Math.cos(a) * R04 * 0.85, oy = Math.sin(a) * R04 * 0.85;
    const dx = Math.cos(a) * 0.55 - 1, dy = Math.sin(a) * 0.55, l = Math.hypot(dx, dy);
    flameBlade(p, hx + ox, hy + oy, dx / l, dy / l, L5, w, -Math.sign(a) * 1.5, N7, n, H4, LAYERS);
  });
  head(p, H4, t, R04, S, hx, hy);
  looped(t, D, 26, S + 200, (r) => ({ a: r.range(-2.4, 2.4), v: r.range(30, 70), life: r.range(0.08, 0.18) }), (q, age) => {
    const ca = Math.cos(q.a), sa = Math.sin(q.a), d = R04 * 0.9 + q.v * age, x = hx + ca * d - V * 0.4 * age, y = hy + sa * d;
    const k = 1 - age / q.life, L5 = 1 + 2 * k;
    p.line(x - ca * L5 + V * 0.02, y - sa * L5, x, y, k > 0.5 ? H4[1] : H4[3]);
    p.glow(x, y, 3, H4[2], 0.4 * k);
  });
  looped(t, D, 30, S + 300, (r) => ({ x: -r.range(2, 16), y: r.range(-3, 3), v: V * r.range(0.3, 0.8), vy: r.range(-20, 20), life: r.range(0.25, 0.55), big: r.chance(0.25), ph: r.range(0, 6.3) }), (q, age) => {
    const [wx, y, wvx, vy] = drift(0, q.y, q.v, q.vy, age, 0, 50, 3, 2);
    const x = q.x + wx - V * age, k = 1 - age / q.life;
    if (q.big) ember(p, x, y, k, 2, EMB, age * 40 + q.ph);
    else spark(p, x, y, wvx - V, vy, k, SPARKS);
  });
  const fl = 0.85 + 0.15 * N7(9, S + 7);
  p.glowLine(hx - 6, hy, -50, -2, 12, GLOW, 0.2 * fl);
  p.glow(hx - 2, hy, 42, GLOW, 0.42 * fl);
  p.glow(hx, hy, 13, H4[1], 0.3 * fl);
}

// vendor/pixelfx/src/fx/fire/fire-ring.js
var fire_ring_exports = {};
__export(fire_ring_exports, {
  act: () => act,
  create: () => create,
  meta: () => meta2
});
var meta2 = {
  name: "Fire ring",
  desc: "A white flash at the feet, then flames race outward along the floor in a ring, flaring as the front passes and burning down behind it over a smouldering scorch.",
  tags: ["fire", "ring", "nova", "aoe", "spell", "ground", "one-shot"],
  size: [224, 128],
  origin: [112, 92],
  duration: 3.9,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  options: {
    palette: ["#4a1712", "#8a1f17", "#c9281f", "#f2561d", "#ff8a2a", "#ffc23d", "#ffe26b", "#fff3a6", "#ffffff"],
    reach: 92,
    seed: 6
  }
};
var HIGH = { turn: 1.15, crouch: 0, fx: -7, fy: -44, bx: 8, by: -44, ffx: -5, fbx: 6 };
var SLAM = { turn: 1.15, crouch: 8, lean: 3, fx: -9, fy: -8, bx: 11, by: -8, ffx: -8, fbx: 9 };
var EASE = { turn: 1, crouch: 2, fx: -8, fy: -17, bx: 9, by: -17, ffx: -4, fbx: 5 };
var act = {
  target: { x: 70 },
  poses: [
    [-0.32, READY],
    [0.02, HIGH],
    [0.27, { ...HIGH, y: -1 }],
    [0.32, SLAM, "snap"],
    [0.85, { ...SLAM, crouch: 7 }],
    [1.5, EASE],
    [2.4, READY],
    [3.9, READY]
  ],
  hits: [
    { t: 0.32, stop: 0.1, shake: 0.28, amp: 3, target: false },
    { t: 0.6, push: 1.2, straw: 10, y: -8, skin: "char" },
    { t: 3.5, push: 0, straw: 0, flash: 0, skin: null }
  ],
  dust: [{ t: 0.32, x: 10, n: 6, dir: 1 }, { t: 0.32, x: -10, n: 6, dir: -1 }]
};
var SY = 0.2;
var CHARGE = 0.32;
var SPREAD = 0.75;
var SOOT = hex("#0d0a12");
var SOOT2 = hex("#17121d");
var WARM = rgb(255, 176, 96);
var EMBER_LAYERS = [[1, 1, 7], [0.7, 0.8, 6], [0.4, 0.55, 5]];
function create(o) {
  const F = fit(o.palette, 9), H4 = hotFirst(F), REACH2 = o.reach, R = new Rng(o.seed), floor = () => 0, S = o.seed * 7;
  const ps = new Particles({ rng: R, ground: floor, sparks: [H4[1], H4[2], H4[4], H4[5]] }), lights = new Lights();
  const GLOW = mix(mix(H4[3], H4[4], 0.5), WHITE, 0.25);
  const front = (t2) => REACH2 * ease.outCubic(clamp((t2 - CHARGE) / SPREAD));
  const reachedAt = (d) => CHARGE + SPREAD * (1 - Math.cbrt(1 - Math.min(1, d / REACH2)));
  const sites = [];
  for (let r = 10; r <= REACH2; r += 9) {
    const per = TAU * Math.sqrt((r * r + (r * SY) ** 2) / 2), n = Math.max(5, Math.round(per / 8.5));
    for (let k = 0; k < n; k++) {
      const a = (k + R.range(0.15, 0.85)) / n * TAU, rr = r + R.range(-3, 3), q = Math.min(1, rr / REACH2);
      sites.push({ x: Math.cos(a) * rr, y: Math.sin(a) * rr * SY, back: Math.sin(a) < 0, t0: reachedAt(rr) + R.range(0, 0.04), life: (0.3 + 1 * q * q) * R.range(0.85, 1.2), h: R.range(9, 15) * (0.6 + 0.55 * q), w: R.range(1.8, 2.7) * (0.75 + 0.3 * q), n: R.int(0, 1e5) });
    }
  }
  sites.sort((a, b) => a.y - b.y);
  let t = 0, burst2 = false;
  const flames = (p, back) => {
    const NZ = (rate, seed2 = 0, off = 0) => noise(t * rate + off, seed2);
    for (const s of sites) {
      if (s.back !== back) continue;
      const age = t - s.t0;
      if (age < 0 || age > s.life) continue;
      const u = age / s.life, rise = ease.outBack(clamp(age / 0.08), 2), fade = 1 - Math.pow(Math.max(0, (u - 0.1) / 0.9), 1.3);
      const h = s.h * rise * fade * (0.85 + 0.15 * noise(t * 3.3, s.n)) * (1 + 0.5 * Math.max(0, noise(t * 2.6, s.n + 70) - 0.55));
      if (h < 1) continue;
      const L5 = u < 0.3 ? back ? BACK_LAYERS : LAYERS : u < 0.65 ? BACK_LAYERS : EMBER_LAYERS;
      flameTongue(p, s.x, s.y, h, s.w * (0.6 + 0.4 * fade), NZ(2.2, s.n + 40) * 1.5 - s.x * 0.02, NZ, s.n, H4, L5);
    }
  };
  const scorch3 = (p) => {
    const fr = front(t), end = 1 - smooth(meta2.duration - 1.2, meta2.duration - 0.15, t);
    if (fr < 1 || end <= 0) return;
    for (let y = Math.floor(-fr * SY); y <= Math.ceil(fr * SY); y++)
      for (let x = Math.floor(-fr); x <= Math.ceil(fr); x++) {
        const d = Math.hypot(x + 0.5, (y + 0.5) / SY);
        if (d > fr) continue;
        const since4 = t - reachedAt(d), h = rand(x, y, S), hot = 1 - since4 / (1.2 + h * 0.9);
        if (hot > 0 && h < 0.03 + 0.06 * hot) {
          p.px(x, y, hot > 0.7 ? H4[3] : hot > 0.45 ? H4[4] : hot > 0.2 ? H4[5] : H4[6]);
          p.light(x, y, H4[4], 0.3 * hot);
          continue;
        }
        p.blend(x, y, h < 0.5 ? SOOT : SOOT2, Math.min(1, since4 * 3) * (0.55 - d / REACH2 * 0.25) * end);
      }
  };
  const ring3 = (p, back) => {
    const k = (t - CHARGE) / (SPREAD + 0.1);
    if (k < 0 || k >= 1) return;
    band(p, 0, 0, front(t) + 1.5, SY, Math.max(1.5, 6 * (1 - k)), k < 0.75 ? 1 : (1 - k) / 0.25, [H4[6], H4[4], H4[2], H4[1]], (g) => Math.sin(g) < 0 === back, k < 0.12);
  };
  return {
    update(dt) {
      t += dt;
      if (t < CHARGE - 0.05 && R.chance(0.9 * dt * 60)) {
        const a = R.range(0, TAU), d = R.range(26, 54), T = R.range(0.18, 0.26), v = d * 3 / (Math.exp(3 * T) - 1);
        const x = Math.cos(a) * d, y = Math.min(-2, -6 + Math.sin(a) * d * 0.45), l = Math.hypot(x, y + 4) || 1;
        ps.spawn(P.STREAK, x, y, -x / l * v, (-4 - y) / l * v, T, R.chance(0.5) ? H4[2] : H4[3]);
      }
      if (t < CHARGE && R.chance(0.5 * dt * 60 * (t / CHARGE))) ps.spawn(P.FIRE, R.range(-4, 4), -1, R.range(-8, 8), -R.range(20, 40), R.range(0.12, 0.24), 0, R.range(1, 2.2));
      if (!burst2 && t >= CHARGE) {
        burst2 = true;
        lights.add(0, -18, 64, WARM, 0.85, 0.5);
        lights.add(0, -6, 30, WHITE, 0.8, 0.08);
        for (let i = 0; i < 40; i++) {
          const a = R.range(0, TAU), sp = R.range(80, 220);
          ps.spawn(P.SPARK, Math.cos(a) * 3, -2, Math.cos(a) * sp, Math.sin(a) * sp * 0.4 - R.range(40, 120), R.range(0.2, 0.5));
        }
      }
      if (t > CHARGE && t < CHARGE + SPREAD + 1.2)
        for (let i = 0; i < 3; i++) {
          if (!R.chance(0.75 * dt * 60)) continue;
          const s = R.pick(sites), age = t - s.t0;
          if (age < 0 || age > s.life * 0.7) continue;
          ps.spawn(P.FIRE, s.x + R.range(-1, 1), s.y - s.h * 0.6, R.range(-5, 5), -R.range(20, 40), R.range(0.2, 0.4), 0, R.range(1.2, 2.4), 0, R.chance(0.5) ? PF.SMOKES | (s.back ? PF.BACK : 0) : s.back ? PF.BACK : 0);
          if (R.chance(0.12)) ps.spawn(P.EMBER, s.x, s.y - s.h * 0.5, R.range(-15, 15), -R.range(30, 70), R.range(0.6, 1.3), H4[3], 1, 0, s.back ? PF.BACK : 0);
        }
      ps.update(dt);
      lights.update(dt);
    },
    drawBack(p) {
      scorch3(p);
      ring3(p, true);
      flames(p, true);
      simDraw(p, ps, H4, "back");
      const fr = front(t), k = t < CHARGE ? 0 : 1 - smooth(CHARGE + SPREAD, CHARGE + SPREAD + 1.4, t);
      if (k > 0) for (let i = 0; i < 16; i++) p.glow(Math.cos(i / 16 * TAU) * fr, Math.sin(i / 16 * TAU) * fr * SY - 3, 16, GLOW, 0.2 * k);
    },
    draw(p) {
      ring3(p, false);
      flames(p, false);
      simDraw(p, ps, H4, "front");
      if (t < CHARGE) p.glow(0, -3, 8 + 22 * (t / CHARGE), GLOW, 0.6 * (t / CHARGE));
      if (t >= CHARGE && t < CHARGE + 0.1) {
        const k2 = 1 - (t - CHARGE) / 0.1;
        p.ellipse(0, -1, 14 * (0.6 + 0.4 * k2), 4, H4[2]);
        p.ellipse(0, -1, 9 * (0.6 + 0.4 * k2), 2.6, k2 > 0.5 ? WHITE : H4[1]);
      }
      const k = smooth(CHARGE - 0.05, CHARGE, t) * (1 - smooth(CHARGE + SPREAD * 0.5, CHARGE + SPREAD + 1.2, t));
      if (k > 0) p.glow(0, -6, 92, GLOW, 0.3 * k);
      lights.draw(p);
    }
  };
}

// vendor/pixelfx/src/fx/fire/flame-pillar.js
var flame_pillar_exports = {};
__export(flame_pillar_exports, {
  create: () => create2,
  meta: () => meta3
});
var meta3 = {
  name: "Flame pillar",
  desc: "The floor cracks and glows, a column of fire erupts white-hot and roars, spewing embers and shedding flame, then collapses into rolling smoke.",
  tags: ["fire", "pillar", "eruption", "spell", "ground", "one-shot"],
  size: [184, 256],
  origin: [92, 232],
  duration: 5,
  loop: false,
  fps: 30,
  bg: "ground",
  options: {
    palette: ["#4a1712", "#8a1f17", "#c9281f", "#f2561d", "#ff8a2a", "#ffc23d", "#ffe26b", "#fff3a6", "#ffffff"],
    stone: "#4a3f69",
    height: 140,
    seed: 5
  }
};
var ERUPT = 0.55;
var RISE = 0.12;
var FALL = 1.95;
var GONE = 2.45;
var SOOT3 = hex("#0d0a12");
var OUTLINE = hex("#1a1422");
var WARM2 = rgb(255, 176, 96);
function stone(c) {
  c = hex(c);
  return { light: mix(scale(c, 1.35), WHITE, 0.08), body: c, shade: scale(c, 0.64), dust: mix(scale(c, 1.2), rgb(150, 140, 150), 0.3) };
}
function rock(p, b, st) {
  const r = 0.6 + b.s * 0.75, fade = Math.min(1, b.life / 0.5), lx = Math.cos(b.a) * r * 0.4, ly = Math.sin(b.a) * r * 0.4;
  p.shade(b.x - r - 1, b.y - r - 1, b.x + r + 1, b.y + r + 1, (x, y, out) => {
    const dx = x - b.x, dy = y - b.y, d = Math.hypot(dx * 1.15, dy);
    if (d > r + 0.9) return;
    const lit = dx * lx + dy * ly;
    out.c = d > r ? OUTLINE : lit < -0.4 ? st.light : lit > 0.6 ? st.shade : st.body;
    out.a = fade;
  });
}
function create2(o) {
  const F = fit(o.palette, 9), H4 = hotFirst(F), HMAX = o.height, st = stone(o.stone), R = new Rng(o.seed), floor = () => 0;
  const ps = new Particles({ rng: R, ground: floor, sparks: [H4[1], H4[2], H4[4], H4[5]] });
  const bits = new Bits({ ground: floor }), lights = new Lights();
  const GLOW = mix(mix(H4[3], H4[4], 0.5), WHITE, 0.25), S = o.seed * 13;
  const cracks3 = [];
  const crack = (x, y, a, len2, t0, w) => {
    const pts = [[x, y]];
    for (let d = 0; d < len2; d += 2) a += R.range(-0.55, 0.55), x += Math.cos(a) * 2, y += Math.sin(a) * 0.76, pts.push([x, y]);
    cracks3.push({ pts, t0, grow: R.range(0.22, 0.36), w });
    return pts;
  };
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * TAU + R.range(-0.25, 0.25), pts = crack(R.range(-1, 1), R.range(-0.3, 0.3), a, R.range(20, 40), R.range(0, 0.16), 1);
    const j = 3 + R.int(0, pts.length - 6);
    if (pts.length > 8) crack(pts[j][0], pts[j][1], a + R.sign() * R.range(0.5, 1), R.range(6, 14), 0.18 + R.range(0, 0.15), 0);
  }
  const strands = Array.from({ length: 7 }, (_, i) => ({ o: (rand(i, S, 1) - 0.5) * 1.4, w: 0.05 + rand(i, S, 2) * 0.06, f: 1 + rand(i, S, 3) * 2 }));
  let t = 0, erupted = false, fell = false;
  const height2 = (tt) => tt < ERUPT ? 0 : tt < ERUPT + RISE ? HMAX * ease.outCubic((tt - ERUPT) / RISE) : tt < FALL ? HMAX * (1 + 0.05 * noise(tt * 3, S)) : HMAX * (1 - ease.inQuad(clamp((tt - FALL) / (GONE - FALL))));
  const width2 = (tt) => tt < ERUPT ? 0 : tt < FALL ? 12 * (1 + 0.45 * Math.exp(-(tt - ERUPT) * 7)) * (0.94 + 0.06 * noise(tt * 9, S + 1)) : 12 * (1 - smooth(FALL, GONE, tt)) + 1.5 * (1 - smooth(GONE - 0.1, GONE, tt));
  const heat2 = (tt) => smooth(0, ERUPT, tt) * 0.75 + 0.25 * smooth(ERUPT - 0.05, ERUPT + 0.1, tt) - smooth(GONE - 0.3, meta3.duration - 0.6, tt) * 1.05;
  function column3(p) {
    const h = height2(t), w0 = width2(t);
    if (h < 1 || w0 < 0.3) return;
    if (t < FALL + 0.25) {
      const k = clamp(w0 / 12), NZ = (rate, seed2, off) => noise(t * rate + off, seed2);
      for (let i = 0; i < 5; i++) {
        const n = (S + i) * 17, dx = (i - 2) * w0 * 0.4, th = (12 + 12 * (0.5 + 0.5 * noise(t * 3.3 + i, n))) * k * (i === 2 ? 1.2 : i % 4 === 0 ? 0.6 : 0.9);
        flameTongue(p, dx + noise(t * 2, n + 2) * 1.5, -h + 12, th, 3.4 * k * (i % 4 === 0 ? 0.7 : 1), -dx * 0.3 + noise(t * 2.2, n + 1) * 3, NZ, n, H4, LAYERS);
      }
    }
    const lvlC = [H4[0], H4[1], H4[2], H4[3], H4[4], H4[5], H4[6], H4[7]];
    for (let y = 0; y >= -h; y--) {
      const v = -y / h, cx = noise(-y * 0.04 + t * 1.6, S + 2) * 1.6 * v;
      const foot = 1 + 0.7 * Math.max(0, 1 - -y / 12) ** 2, top = 1 - smooth(0.82, 1, v) * 0.7;
      const wl = w0 * foot * top * (1 + 0.65 * Math.max(0, noise(y * 0.2 + t * 8, S + 3)) ** 1.5), wr = w0 * foot * top * (1 + 0.65 * Math.max(0, noise(y * 0.2 + t * 8, S + 4)) ** 1.5);
      const pulse3 = (-y * 0.032 + t * 3.6) % 1 < 0.09 ? 1 : 0;
      for (let x = Math.floor(cx - wl * 1.15); x <= Math.ceil(cx + wr * 1.15); x++) {
        const dx = x + 0.5 - cx, q = Math.abs(dx) / (dx < 0 ? wl : wr);
        if (q > 1.15) continue;
        let lvl = q < 0.12 ? 0 : q < 0.26 ? 1 : q < 0.42 ? 2 : q < 0.56 ? 3 : q < 0.7 ? 4 : q < 0.84 ? 5 : q < 0.96 ? 6 : 7;
        for (const s of strands) if (Math.abs(dx / w0 - s.o - 0.06 * Math.sin(t * s.f * 3 + s.o * 9)) < s.w) lvl = Math.max(0, lvl - 1);
        lvl = Math.max(0, lvl - pulse3);
        if (lvl === 7 && rand(x, y, Math.floor(t * 20)) < 0.5) continue;
        p.px(x, y, lvlC[lvl]);
      }
      if (y % 12 === 0) p.glow(cx, y, w0 * 2.4 + 8, GLOW, 0.28 * clamp(w0 / 12));
    }
    p.glow(0, -h * 0.45, 92, GLOW, 0.3 * clamp(w0 / 12));
  }
  function cracksDraw(p) {
    const k = heat2(t);
    if (k <= -0.05) return;
    for (const c of cracks3) {
      const n = Math.floor(c.pts.length * clamp((t - c.t0) / c.grow));
      for (let i = 1; i < n; i++) {
        const u = i / c.pts.length, hot = k * (1 - 0.45 * u), [x0, y0] = c.pts[i - 1], [x1, y1] = c.pts[i];
        if (hot < 0) {
          const a = 1 + hot * 3;
          if (a > 0) p.line(x0, y0, x1, y1, SOOT3, a);
          continue;
        }
        const col = hot > 0.85 ? H4[1] : hot > 0.65 ? H4[2] : hot > 0.45 ? H4[4] : hot > 0.25 ? H4[5] : hot > 0.1 ? H4[6] : H4[7];
        if (c.w && i < c.pts.length * 0.5 && hot > 0.2) p.line(x0, y0 + 1, x1, y1 + 1, hot > 0.6 ? H4[5] : H4[6]), p.line(x0, y0 - 1, x1, y1 - 1, H4[7]);
        p.line(x0, y0, x1, y1, col);
        if (i % 2 === 0) p.glow(x1, y1, 5 + 7 * hot, GLOW, 0.3 * hot);
      }
    }
    if (k > 0) floorLight(p, 0, 0.5, 44, 8, GLOW, 0.35 * k);
  }
  return {
    update(dt) {
      t += dt;
      if (t < ERUPT && R.chance(0.6 * dt * 60 * smooth(0.15, ERUPT, t))) ps.spawn(P.FIRE, R.range(-5, 5), -1, R.range(-6, 6), -R.range(20, 45), R.range(0.15, 0.3), 0, R.range(1, 2.2));
      if (t < ERUPT && R.chance(0.5 * dt * 60 * smooth(0, ERUPT, t))) {
        const c = R.pick(cracks3), i = R.int(0, Math.floor(c.pts.length * clamp((t - c.t0) / c.grow)) - 1);
        if (i >= 0) {
          const [x, y] = c.pts[i];
          if (R.chance(0.5)) ps.spawn(P.FIRE, x, y - 1, R.range(-5, 5), -R.range(15, 35), R.range(0.15, 0.3), 0, R.range(0.8, 1.6));
          else ps.spawn(P.EMBER, x, y - 1, R.range(-15, 15), -R.range(30, 70), R.range(0.5, 1), H4[3], 1);
        }
      }
      if (!erupted && t >= ERUPT) {
        erupted = true;
        lights.add(0, -40, 90, WARM2, 0.7, 0.6);
        lights.add(0, -8, 44, WHITE, 0.7, 0.1);
        for (let i = 0; i < 70; i++) {
          const a = -Math.PI / 2 + R.range(-1.1, 1.1), sp = R.range(100, 260);
          ps.spawn(P.SPARK, R.range(-4, 4), -2, Math.cos(a) * sp, Math.sin(a) * sp, R.range(0.25, 0.7));
        }
        for (let i = 0; i < 18; i++) bits.add({ kind: B.CHUNK, x: R.range(-6, 6), y: -2, vx: R.range(-110, 110), vy: -R.range(150, 330), g: 1, drag: 0.4, bounce: 0.3, life: R.range(1.6, 2.4), a: R.range(0, TAU), va: R.range(-16, 16), s: R.int(1, 3) });
        for (let i = 0; i < 60; i++) {
          const a = -Math.PI / 2 + R.range(-0.9, 0.9), sp = R.range(80, 260);
          ps.spawn(P.GRIT, R.range(-5, 5), -1, Math.cos(a) * sp, Math.sin(a) * sp, R.range(1, 1.8), R.pick([st.light, st.body, st.body, st.shade]), R.chance(0.4) ? 2 : 1);
        }
        for (let i = 0; i < 14; i++) {
          const s = R.sign();
          ps.spawn(P.SMOKE, s * R.range(2, 10), -R.range(1, 4), s * R.range(40, 110), -R.range(2, 10), R.range(1, 1.8), st.dust, R.range(4, 7), R.range(0, 0.06), PF.BIG);
        }
      }
      const h = height2(t), w = width2(t);
      if (t > ERUPT && t < GONE && h > 4) {
        if (R.chance(0.9 * dt * 60)) {
          const s = R.sign(), y = -R.range(4, h * 0.9);
          ps.spawn(P.FIRE, s * w * R.range(0.7, 1.1), y, s * R.range(15, 40), -R.range(30, 70), R.range(0.25, 0.5), 0, R.range(1.6, 3.2), 0, R.chance(0.35) ? PF.SMOKES : 0);
        }
        if (R.chance(0.7 * dt * 60)) ps.spawn(P.FIRE, R.range(-w, w), -h + R.range(0, 6), R.range(-20, 20), -R.range(30, 80), R.range(0.35, 0.7), 0, R.range(3, 5.5), 0, R.chance(0.6) ? PF.SMOKES | (t < FALL - 0.3 ? PF.BIG : 0) : 0);
        if (t < FALL && R.chance(0.5 * dt * 60)) ps.spawn(P.EMBER, R.range(-w, w) * 0.6, -h + 4, R.range(-60, 60), -R.range(50, 110), R.range(0.7, 1.3), H4[3], R.chance(0.2) ? 2 : 1);
      }
      if (t >= FALL && !fell) fell = true;
      if (fell && t < GONE - 0.1 && R.chance(1.6 * dt * 60)) ps.spawn(P.FIRE, R.range(-w - 2, w + 2), -h - R.range(0, 8), R.range(-30, 30), -R.range(10, 50), R.range(0.4, 0.75), 0, R.range(3.5, 6.5), 0, PF.SMOKES);
      bits.update(dt);
      for (const b of bits.list)
        if (b.rest && !b.dusted) {
          b.dusted = true;
          for (let i = 0; i < 3; i++) ps.spawn(P.DUST, b.x + R.range(-1.5, 1.5), -0.5, R.sign() * R.range(8, 35), -R.range(2, 18), R.range(0.3, 0.6), st.dust, R.range(1.3, 2.6));
        }
      ps.update(dt);
      lights.update(dt);
    },
    drawBack(p) {
      cracksDraw(p);
      simDraw(p, ps, H4, "back");
      const k = (t - ERUPT) / 0.45;
      if (k > 0 && k < 1) band(p, 0, 0.5, 84 * ease.outCubic(k), 0.18, Math.max(1, 4 * (1 - k)), 1.15 - k, [st.body, st.light, H4[4], H4[1]], (g) => Math.sin(g) < 0);
    },
    draw(p) {
      column3(p);
      for (const b of bits.list) rock(p, b, st);
      simDraw(p, ps, H4, "front");
      const k = (t - ERUPT) / 0.45;
      if (k > 0 && k < 1) band(p, 0, 0.5, 84 * ease.outCubic(k), 0.18, Math.max(1, 4 * (1 - k)), 1.15 - k, [st.body, st.light, H4[4], H4[1]], (g) => Math.sin(g) >= 0, k < 0.15);
      const f = (t - ERUPT) / 0.08;
      if (f > 0 && f < 1) {
        p.ellipse(0, -2, 16 * (1 - f * 0.3), 6, H4[2]);
        p.ellipse(0, -3, 11 * (1 - f * 0.3), 4, f < 0.5 ? WHITE : H4[1]);
      }
      lights.draw(p);
    }
  };
}

// vendor/pixelfx/src/fx/fire/meteor.js
var meteor_exports = {};
__export(meteor_exports, {
  create: () => create3,
  meta: () => meta4
});
var meta4 = {
  name: "Meteor",
  desc: "A burning rock streaks in from the upper left in a comet of fire and smashes into the floor: a white flash, a fireball, rocks and brands thrown, a glowing crater that cools.",
  tags: ["fire", "meteor", "impact", "explosion", "spell", "debris", "one-shot"],
  size: [272, 232],
  origin: [150, 208],
  duration: 5,
  loop: false,
  fps: 30,
  bg: "ground",
  options: {
    palette: ["#4a1712", "#8a1f17", "#c9281f", "#f2561d", "#ff8a2a", "#ffc23d", "#ffe26b", "#fff3a6", "#ffffff"],
    stone: "#4a3f69",
    rock: ["#120e16", "#2a2230", "#463a4a", "#6a5a66"],
    seed: 9
  }
};
var HIT = 0.62;
var FROM = [-112, -142];
var SOOT4 = hex("#0d0a12");
var SOOT22 = hex("#17121d");
var OUTLINE2 = hex("#1a1422");
var WARM3 = rgb(255, 176, 96);
function stone2(c) {
  c = hex(c);
  return { light: mix(scale(c, 1.35), WHITE, 0.08), body: c, shade: scale(c, 0.64), dust: mix(scale(c, 1.2), rgb(150, 140, 150), 0.3) };
}
function rock2(p, b, st) {
  const r = 0.6 + b.s * 0.75, fade = Math.min(1, b.life / 0.5), lx = Math.cos(b.a) * r * 0.4, ly = Math.sin(b.a) * r * 0.4;
  p.shade(b.x - r - 1, b.y - r - 1, b.x + r + 1, b.y + r + 1, (x, y, out) => {
    const dx = x - b.x, dy = y - b.y, d = Math.hypot(dx * 1.15, dy);
    if (d > r + 0.9) return;
    const lit = dx * lx + dy * ly;
    out.c = d > r ? OUTLINE2 : lit < -0.4 ? st.light : lit > 0.6 ? st.shade : st.body;
    out.a = fade;
  });
}
function create3(o) {
  const F = fit(o.palette, 9), H4 = hotFirst(F), RK = fit(o.rock, 4), st = stone2(o.stone), R = new Rng(o.seed), floor = () => 0, S = o.seed * 11;
  let blazes;
  const ps = new Particles({ rng: R, ground: floor, sparks: [H4[1], H4[2], H4[4], H4[5]], onLand: (x, y) => blazes.add(x, y - 0.25, R.range(0.9, 1.6), R.range(0.5, 0.85)) });
  blazes = new Blazes(ps);
  const bits = new Bits({ ground: floor }), lights = new Lights(), GLOW = mix(mix(H4[3], H4[4], 0.5), WHITE, 0.25);
  const len2 = Math.hypot(FROM[0], FROM[1]), ux = -FROM[0] / len2, uy = -FROM[1] / len2;
  const pos = (tt) => {
    const k = ease.inQuad(clamp(tt / HIT)) * 0.35 + clamp(tt / HIT) * 0.65;
    return [FROM[0] * (1 - k), FROM[1] * (1 - k)];
  };
  let t = 0, hit = false, last = pos(0);
  const meteor = (p, x, y, R04, cool, alpha = 1) => {
    p.shade(x - R04 - 2, y - R04 - 2, x + R04 + 2, y + R04 + 2, (px, py, out) => {
      out.a = alpha;
      const dx = px - x, dy = py - y, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx), rr = R04 * (1 + 0.18 * noise(a * 2.2 + 3, S) + 0.1 * noise(a * 5, S + 1));
      if (d > rr + 1) return;
      if (d > rr) return OUTLINE2;
      const face = (dx * ux + dy * uy) / Math.max(1, d), heat2 = (1 - cool) * (face * 0.6 + 0.5 - d / rr * 0.25);
      if (heat2 > 0.62) return heat2 > 0.85 ? H4[0] : heat2 > 0.74 ? H4[1] : H4[2];
      if (heat2 > 0.42) return H4[4];
      const h = rand(Math.floor(px - x), Math.floor(py - y), S + 3);
      if (h < 0.22 * (1 - cool * 0.7)) return 1 - cool > 0.5 ? H4[4] : H4[6];
      return dx * -0.6 + dy * -0.8 > 0 ? RK[2] : d / rr > 0.6 ? RK[0] : RK[1];
    });
  };
  const crater2 = (p) => {
    if (t < HIT) return;
    const a = t - HIT, end = 1 - smooth(meta4.duration - 1, meta4.duration - 0.15, t), rx = 36 * Math.min(1, a / 0.08), ry = 6;
    for (let y = -1; y <= 3; y++)
      for (let x = Math.floor(-rx); x <= Math.ceil(rx); x++) {
        const dx = (x + 0.5) / rx, dy = (y + 0.5) / ry, d = Math.sqrt(dx * dx + dy * dy);
        if (d > 1) continue;
        const k = rand(x * 31 + y, S + 5), T = Math.pow(clamp(1 - a / 2.6), 1.3) * (1.25 - d) - k * 0.35;
        if (T > 0.06) {
          const ramp3 = [H4[0], H4[1], H4[2], H4[3], H4[4], H4[5], H4[6], H4[7], H4[8]], c = ramp3[Math.min(8, Math.floor((1 - Math.min(1, T)) * 8))];
          p.dot(x, y, c, end);
          if ((x & 3) === 0) p.glow(x + 0.5, y, 7, c, 0.2 * T * end);
        } else p.dot(x, y, d < 0.55 ? SOOT4 : SOOT22, (d < 0.95 - k * 0.3 ? 1 : 1 - d) * end);
      }
    for (let x = -40; x <= 40; x++) {
      const e = Math.abs(x) / 40, hh = e < 0.7 ? 0 : Math.round(2.4 * Math.sin((e - 0.7) / 0.3 * Math.PI) * (0.6 + 0.4 * rand(x, S + 7)));
      for (let j = 0; j < hh; j++) p.dot(x, -1 - j, j === hh - 1 ? mix(st.light, H4[4], 0.5 * clamp(1 - a / 2)) : st.shade, end);
      if (hh) p.dot(x, 0, OUTLINE2, end);
    }
  };
  return {
    update(dt) {
      t += dt;
      if (t < HIT) {
        const [x, y] = pos(t), vx = (x - last[0]) / dt, vy = (y - last[1]) / dt;
        last = [x, y];
        for (let i = 0; i < 3; i++) {
          if (!R.chance(0.8 * dt * 60)) continue;
          ps.spawn(P.FIRE, x - ux * R.range(2, 8) + R.range(-3, 3), y - uy * R.range(2, 8) + R.range(-3, 3), vx * 0.15 + R.range(-20, 20), vy * 0.15 + R.range(-30, 10), R.range(0.3, 0.6), 0, R.range(3, 6), 0, R.chance(0.65) ? PF.SMOKES | PF.BIG : 0);
        }
        if (R.chance(0.6 * dt * 60)) ps.spawn(P.SPARK, x, y, vx * 0.35 + R.range(-80, 80), vy * 0.35 + R.range(-80, 40), R.range(0.2, 0.5));
        if (R.chance(0.3 * dt * 60)) ps.spawn(P.EMBER, x, y, vx * 0.1 + R.range(-30, 30), vy * 0.1 + R.range(-40, 0), R.range(0.8, 1.6), H4[3], R.chance(0.2) ? 2 : 1);
      } else if (!hit) {
        hit = true;
        lights.add(0, -40, 100, WARM3, 0.95, 0.9);
        lights.add(0, -20, 46, WHITE, 0.9, 0.12);
        for (let i = 0; i < 34; i++) {
          const a = -Math.PI / 2 + R.range(-1.3, 1.3) + 0.25, sp = R.range(50, 210);
          ps.spawn(P.FIRE, R.range(-6, 6), -R.range(2, 10), Math.cos(a) * sp, Math.sin(a) * sp * 0.75 - 30, R.range(0.5, 1.1), 0, R.range(5, 9), 0, R.chance(0.5) ? PF.SMOKES | PF.BIG : 0);
        }
        for (let i = 0; i < 9; i++) ps.spawn(P.FIRE, R.range(-6, 6), -6, R.range(-14, 14), -R.range(130, 220), R.range(0.8, 1.2), 0, R.range(6, 8.5), R.range(0, 0.12), PF.SMOKES | PF.BIG);
        for (let i = 0; i < 20; i++) {
          const a = R.range(-Math.PI, 0), d = R.range(4, 18);
          ps.spawn(P.SMOKE, Math.cos(a) * d, -R.range(6, 24), Math.cos(a) * R.range(10, 40), -R.range(30, 110), R.range(1.8, 2.8), 0, R.range(8, 12), R.range(0.15, 0.5), PF.BIG);
        }
        for (let i = 0; i < 16; i++) {
          const s = R.sign();
          ps.spawn(P.SMOKE, s * R.range(4, 18), -R.range(1, 5), s * R.range(60, 130) + 10, -R.range(2, 12), R.range(1.2, 2), st.dust, R.range(5, 8), R.range(0, 0.06), PF.BIG);
        }
        for (let i = 0; i < 90; i++) {
          const a = -Math.PI / 2 + R.range(-1.3, 1.3) + 0.15, sp = R.range(100, 300);
          ps.spawn(P.SPARK, 0, -4, Math.cos(a) * sp, Math.sin(a) * sp, R.range(0.2, 0.7));
        }
        for (let i = 0; i < 36; i++) {
          const a = R.range(0, TAU), sp = R.range(40, 150);
          ps.spawn(P.EMBER, Math.cos(a) * 8, -8 + Math.sin(a) * 6, Math.cos(a) * sp, Math.sin(a) * sp - 70, R.range(1.2, 2.6), H4[3]);
        }
        for (let i = 0; i < 10; i++) {
          const a = -Math.PI / 2 + R.range(-1, 1.05), sp = R.range(130, 240);
          ps.spawn(P.BRAND, 0, -6, Math.cos(a) * sp, Math.sin(a) * sp, R.range(0.7, 1.3));
        }
        for (let i = 0; i < 28; i++)
          bits.add({ kind: B.CHUNK, x: R.range(-8, 8), y: -3, vx: R.range(-80, 110), vy: -R.range(140, 340), g: 1, drag: 0.4, bounce: 0.3, life: R.range(1.8, 2.8), a: R.range(0, TAU), va: R.range(-16, 16), s: R.int(1, 3), ramp: [OUTLINE2, st.shade, st.body, st.light, mix(st.light, WHITE, 0.3)] });
        for (let i = 0; i < 80; i++) {
          const u = R.range(-1, 1), a = -Math.PI / 2 + u * 0.7 + 0.15, sp = R.range(90, 270) * (1 - 0.4 * Math.abs(u));
          ps.spawn(P.GRIT, u * 6, -1, Math.cos(a) * sp, Math.sin(a) * sp, R.range(1.2, 2.2), R.pick([st.light, st.body, st.body, st.shade]), R.chance(0.45) ? 2 : 1);
        }
      }
      bits.update(dt);
      for (const b of bits.list)
        if (b.rest && !b.dusted) {
          b.dusted = true;
          for (let i = 0; i < 3; i++) ps.spawn(P.DUST, b.x + R.range(-1.5, 1.5), -0.5, R.sign() * R.range(8, 35), -R.range(2, 18), R.range(0.3, 0.6), st.dust, R.range(1.3, 2.6));
        }
      blazes.update(dt);
      ps.update(dt);
      lights.update(dt);
    },
    drawBack(p) {
      crater2(p);
      simDraw(p, ps, H4, "back");
      blazes.drawBack(p);
      const k = (t - HIT) / 0.5;
      if (k > 0 && k < 1) band(p, 0, 0.5, 110 * ease.outCubic(k), 0.16, Math.max(1, 5 * (1 - k)), 1.15 - k, [st.body, st.light, H4[4], H4[1]], (g) => Math.sin(g) < 0);
    },
    draw(p) {
      const k = (t - HIT) / 0.5;
      if (k > 0 && k < 1) band(p, 0, 0.5, 110 * ease.outCubic(k), 0.16, Math.max(1, 5 * (1 - k)), 1.15 - k, [st.body, st.light, H4[4], H4[1]], (g) => Math.sin(g) >= 0, k < 0.12);
      for (const b of bits.list) rock2(p, b, st);
      if (t < HIT) {
        const [x, y] = pos(t), NZ = (rate, seed2 = 0, off = 0) => noise(t * rate + off, seed2);
        floorLight(p, 0, 0.5, 30 + 40 * (t / HIT), 7, GLOW, 0.5 * (t / HIT) ** 2);
        [[36, 7, 0], [26, 7.5, -2.5], [26, 7.5, 2.5], [16, 8, 0]].forEach(([L5, w, off], i) => {
          const n = (S + i) * 13;
          flameBlade(p, x - uy * off, y + ux * off, -ux, -uy, L5 * (0.85 + 0.25 * NZ(5, n)), w, NZ(3, n + 3) * 3, NZ, n, H4, LAYERS, 0.5, 1.6);
        });
        meteor(p, x, y, 6.5, 0);
        p.glow(x, y, 46, GLOW, 0.55);
        p.glow(x, y, 12, H4[1], 0.4);
      } else {
        const a = t - HIT, cool = clamp(a / 2.8), end = 1 - smooth(meta4.duration - 1.1, meta4.duration - 0.2, t);
        if (end > 0) {
          meteor(p, 0, 0, 5.5, cool, end);
          p.glow(0, -2, 22, GLOW, 0.4 * (1 - cool) * end);
        }
      }
      simDraw(p, ps, H4, "front");
      const f = (t - HIT) / 0.08;
      if (f > 0 && f < 1) {
        p.circle(0, -6, 11 * (1 - f * 0.3) + 1.5, H4[3]);
        p.circle(0, -6, 11 * (1 - f * 0.3), f < 0.5 ? H4[1] : H4[2]);
        p.circle(0, -6, 7 * (1 - f * 0.3), f < 0.5 ? WHITE : H4[1]);
      }
      const fr = (t - HIT) / 0.24;
      if (fr > 0 && fr < 1) flare(p, 0, -6, 44 * Math.pow(1 - fr, 1.4), 1 - fr, [H4[6], H4[4], H4[2], H4[1]]);
      lights.draw(p);
    }
  };
}

// vendor/pixelfx/src/fx/explosions/small-explosion.js
var small_explosion_exports = {};
__export(small_explosion_exports, {
  create: () => create4,
  meta: () => meta5
});
var meta5 = {
  name: "Explosion",
  desc: "A ground blast: a white flash and shock rings, fire that cools into a rolling smoke column, sparks, burning brands that land and keep burning, tumbling rocks and a glowing scorch.",
  tags: ["explosion", "fire", "smoke", "debris", "impact", "one-shot"],
  size: [300, 240],
  origin: [150, 196],
  duration: 5.4,
  loop: false,
  fps: 30,
  bg: "ground",
  options: { palette: ["#4a1712", "#c9281f", "#f2561d", "#ff8a2a", "#ffc23d", "#ffe26b", "#fff3a6", "#ffffff"], stone: "#4a3f69", size: 1, seed: 7 }
};
var SOOT5 = hex("#0d0a12");
var SOOT23 = hex("#17121d");
var OUTLINE3 = hex("#1a1422");
var WARM4 = rgb(255, 176, 96);
function stone3(c) {
  c = hex(c);
  return { light: mix(scale(c, 1.35), WHITE, 0.08), body: c, shade: scale(c, 0.64), dust: mix(scale(c, 1.2), rgb(150, 140, 150), 0.3) };
}
function scorch(p, F, t, rx0, cool, fade) {
  if (fade <= 0) return;
  const rx = rx0 * Math.min(1, t / 0.08), ry = 4, heat2 = [...F].reverse();
  for (let y = 0; y <= 2; y++)
    for (let x = Math.floor(-rx); x <= Math.ceil(rx); x++) {
      const dx = (x + 0.5) / rx, dy = (y + 0.5) / ry, d = Math.sqrt(dx * dx + dy * dy);
      if (d > 1) continue;
      const k = rand(x * 31 + y, 3), T = Math.pow(clamp(1 - t / cool), 1.4) * (1.25 - d) - k * 0.35;
      if (T > 0.06) {
        const c = heat2[Math.min(heat2.length - 1, Math.floor((1 - Math.min(1, T)) * (heat2.length - 1)))];
        p.dot(x, y, c, fade);
        if ((x & 3) === 0) p.glow(x + 0.5, y, 6, c, 0.18 * T * fade);
      } else p.dot(x, y, d < 0.5 ? SOOT5 : SOOT23, (d < 0.95 - k * 0.3 ? 1 : 1 - d) * fade);
    }
}
function rock3(p, b, st) {
  const r = 0.6 + b.s * 0.75, fade = Math.min(1, b.life / 0.5), lx = Math.cos(b.a) * r * 0.4, ly = Math.sin(b.a) * r * 0.4;
  p.shade(b.x - r - 1, b.y - r - 1, b.x + r + 1, b.y + r + 1, (x, y, out) => {
    const dx = x - b.x, dy = y - b.y, d = Math.hypot(dx * 1.15, dy);
    if (d > r + 0.9) return;
    const lit = dx * lx + dy * ly;
    out.c = d > r ? OUTLINE3 : lit < -0.4 ? st.light : lit > 0.6 ? st.shade : st.body;
    out.a = fade;
  });
}
function create4(o) {
  const F = fit(o.palette, 8), S = o.size, RAD = 18 * S, POWER = 0.9 * Math.pow(S, 0.8), EARTH = 1.6, st = stone3(o.stone);
  const R = new Rng(o.seed), floor = () => 0;
  let blazes;
  const ps = new Particles({ rng: R, ground: floor, sparks: [F[6], F[5], F[3], F[2]], onLand: (x, y) => blazes.add(x, y - 0.25, R.range(0.9, 1.5), R.range(0.55, 0.85)) });
  blazes = new Blazes(ps);
  const rocks = new Bits({ ground: floor }), lights = new Lights(), flashes = [], rings = [];
  const Y2 = -RAD * 0.3;
  let t = 0;
  flashes.push({ r: RAD * 1.05, life: 0.06, max: 0.06 });
  rings.push({ r0: RAD * 0.45, r1: RAD * 2.7, life: 0.34, max: 0.34, thick: 3, c: F[5] }, { r0: RAD * 0.3, r1: RAD * 1.6, life: 0.22, max: 0.22, thick: 1.8, c: F[3] });
  lights.add(0, Y2, RAD * 3.4, WARM4, 0.6 * POWER, 0.7);
  lights.add(0, Y2, RAD * 1.6, WHITE, 0.6, 0.08);
  for (let i = 0; i < 5; i++) ps.spawn(P.FIRE, R.range(-2.5, 2.5), Y2 + R.range(-2.5, 2.5), R.range(-20, 20), R.range(-40, -10), R.range(0.18, 0.3), 0, R.range(RAD * 0.4, RAD * 0.55));
  for (let i = 0; i < Math.round(28 * POWER); i++) {
    const a = R.range(0, TAU), d = R.range(0, RAD * 0.55), sp = R.range(40, 210) * POWER;
    ps.spawn(P.FIRE, Math.cos(a) * d, Y2 + Math.sin(a) * d, Math.cos(a) * sp, Math.sin(a) * sp * 0.8 - 40, R.range(0.55, 1.15), 0, R.range(RAD * 0.22, RAD * 0.46), 0, R.chance(0.45) ? PF.SMOKES | PF.BIG : 0);
  }
  for (let i = 0; i < 5; i++) {
    const a = R.range(0, TAU), d = R.range(RAD * 0.1, RAD * 0.5);
    ps.spawn(P.SMOKE, Math.cos(a) * d, Y2 + Math.sin(a) * d, Math.cos(a) * 30, Math.sin(a) * 20 - 30, R.range(0.9, 1.5), rgb(34, 29, 38), R.range(RAD * 0.15, RAD * 0.26), R.range(0.06, 0.2), PF.BIG);
  }
  for (let i = 0; i < 5; i++) ps.spawn(P.FIRE, R.range(-RAD * 0.25, RAD * 0.25), Y2, R.range(-12, 12), R.range(-180, -100), R.range(0.8, 1.3), 0, R.range(RAD * 0.24, RAD * 0.36), R.range(0, 0.1), R.chance(0.6) ? PF.SMOKES | PF.BIG : 0);
  for (let i = 0; i < Math.round(10 * POWER); i++) {
    const a = R.range(0, TAU), d = R.range(0, RAD * 0.7), sp = R.range(15, 100);
    ps.spawn(P.SMOKE, Math.cos(a) * d, Y2 + Math.sin(a) * d, Math.cos(a) * sp, Math.sin(a) * sp * 0.6 - 35, R.range(1.8, 2.8), 0, R.range(RAD * 0.26, RAD * 0.44), R.range(0.12, 0.45), PF.BIG);
  }
  for (let i = 0; i < Math.round(80 * POWER); i++) {
    const a = R.range(0, TAU), sp = R.range(140, 380) * POWER;
    ps.spawn(P.SPARK, 0, Y2, Math.cos(a) * sp, Math.sin(a) * sp - 70, R.range(0.18, 0.6));
  }
  for (let i = 0; i < Math.round(40 * POWER); i++) {
    const a = R.range(0, TAU), sp = R.range(30, 150);
    ps.spawn(P.EMBER, Math.cos(a) * RAD * 0.4, Y2 + Math.sin(a) * RAD * 0.4, Math.cos(a) * sp, Math.sin(a) * sp - 75, R.range(1.2, 2.6), F[3]);
  }
  for (let i = 0; i < Math.round(R.range(9, 14) * Math.max(0, POWER - 0.55)); i++) {
    const a = -Math.PI / 2 + R.range(-1.35, 1.35), sp = R.range(170, 330);
    ps.spawn(P.BRAND, 0, Y2, Math.cos(a) * sp, Math.sin(a) * sp, R.range(0.7, 1.3));
  }
  for (let i = 0; i < Math.round(RAD * 0.5); i++) {
    const s = R.sign();
    ps.spawn(P.SMOKE, s * R.range(0, RAD * 0.6), -R.range(1, 5 + RAD * 0.04), s * R.range(3, 9.5) * RAD, -R.range(2, 15), R.range(1.1, 2), st.dust, R.range(4, 7) + RAD / 6, R.range(0, 0.06), PF.BIG);
  }
  for (let i = 0; i < 26 * Math.min(1.5, S); i++)
    rocks.add({ kind: B.CHUNK, x: R.range(-0.4, 0.4) * RAD, y: -3, vx: R.range(-9, 9) * RAD * 0.25, vy: -R.range(7, 16) * RAD * 0.9, g: 1, drag: 0.4, bounce: 0.3, life: R.range(1.8, 2.6), a: R.range(0, TAU), va: R.range(-16, 16), s: R.int(1, 3) });
  for (let i = 0; i < Math.round(EARTH * RAD * 4); i++) {
    const u = R.range(-1, 1), a = -Math.PI / 2 + u * 0.5, sp = R.range(5, 15) * RAD * (1 - 0.45 * Math.abs(u));
    ps.spawn(P.GRIT, u * 0.25 * RAD, -1, Math.cos(a) * sp, Math.sin(a) * sp, R.range(1.2, 2.2), R.pick([st.light, st.body, st.body, st.shade]), R.chance(0.45) ? 2 : 1);
  }
  for (let i = 0; i < Math.round(EARTH * 12); i++)
    ps.spawn(P.SMOKE, R.range(-0.3, 0.3) * RAD, -R.range(2, RAD * 0.6), R.range(-15, 15), -R.range(60, 190) * EARTH * 0.6, R.range(1.6, 2.6), st.dust, R.range(5, 9) * Math.sqrt(S) + RAD / 7, R.range(0, 0.15), PF.BIG);
  return {
    update(dt) {
      t += dt;
      for (const a of [flashes, rings]) for (let i = a.length - 1; i >= 0; i--) if ((a[i].life -= dt) <= 0) a.splice(i, 1);
      rocks.update(dt);
      for (const b of rocks.list)
        if (b.rest && !b.dusted) {
          b.dusted = true;
          for (let i = 0; i < 3; i++) ps.spawn(P.DUST, b.x + R.range(-1.5, 1.5), -0.5, R.sign() * R.range(10, 55) * 0.6, -R.range(2, 22), R.range(0.3, 0.65), st.dust, R.range(1.3, 2.8));
        }
      blazes.update(dt);
      ps.update(dt);
      lights.update(dt);
    },
    drawBack(p) {
      scorch(p, F, t, 22 * S, 1.2 + RAD / 14, 1 - smooth(meta5.duration - 1.2, meta5.duration - 0.2, t));
      ps.draw(p, "back");
      blazes.drawBack(p);
      const k = t / 0.5;
      if (k < 1) band(p, 0, 0.5, 80 * S * ease.outCubic(k), 0.16, Math.max(1, (2 + RAD / 9) * (1 - k)), 1.15 - k, [st.body, st.light, F[3], F[6]], (g) => Math.sin(g) < 0);
    },
    draw(p) {
      const k = t / 0.5;
      if (k < 1) band(p, 0, 0.5, 80 * S * ease.outCubic(k), 0.16, Math.max(1, (2 + RAD / 9) * (1 - k)), 1.15 - k, [st.body, st.light, F[3], F[6]], (g) => Math.sin(g) >= 0);
      for (const b of rocks.list) rock3(p, b, st);
      ps.draw(p, "front");
      for (const f of flashes) {
        const k2 = f.life / f.max, r = f.r * (0.8 + 0.2 * k2);
        p.circle(0, Y2, r + 1.2, F[2]);
        p.circle(0, Y2, r, k2 > 0.45 ? F[6] : F[5]);
        p.circle(0, Y2, r * 0.6, k2 > 0.45 ? WHITE : F[6]);
      }
      for (const r of rings) {
        const k2 = r.life / r.max, e = 1 - Math.pow(k2, 3);
        p.ring(0, Y2, r.r0 + (r.r1 - r.r0) * e, Math.max(1, r.thick * k2 + 0.4), r.c, Math.min(1, k2 * 1.6));
      }
      lights.draw(p);
    }
  };
}

// vendor/pixelfx/src/fx/melee/sword-slash.js
var sword_slash_exports = {};
__export(sword_slash_exports, {
  act: () => act2,
  create: () => create5,
  meta: () => meta6
});
var meta6 = {
  name: "Sword slash",
  desc: "A tilted crescent whips round in two frames, cools from white to deep blue as it trails off, glints at the tip and throws sparks.",
  tags: ["melee", "slash", "sword", "combat", "directional", "one-shot"],
  size: [136, 104],
  origin: [44, 92],
  duration: 0.75,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  options: {
    palette: ["#212f6b", "#2c58aa", "#3a8bd8", "#62c8f4", "#b8c9e8", "#e8f1ff", "#ffffff"],
    sparks: ["#fff3a6", "#ffe26b", "#ff8a2a", "#f2561d"],
    radius: 42,
    seed: 2
  }
};
var GUARD = { ...READY, weapon: "sword", fx: 12, fy: -21, sa: -0.85 };
var WIND = { ...GUARD, x: -8, crouch: 4, lean: -4, fx: -7, fy: -35, sa: -2.65, bx: 9, by: -25, armsFront: true, ffx: 9, fbx: -8 };
var CUT = { ...GUARD, x: 0, crouch: 2, lean: 3, fx: 16, fy: -37, sa: -1.45, bx: -7, by: -24, ffx: 11, fbx: -10, ghost: 1 };
var DOWN = { ...GUARD, x: 2, crouch: 5, lean: 5, fx: 20, fy: -21, sa: 0.62, bx: -9, by: -24, ffx: 13, fbx: -10, toeB: true };
var act2 = {
  target: { x: 58 },
  poses: [
    [-0.55, { ...GUARD, x: -8 }],
    [-0.3, WIND],
    [-0.08, { ...WIND, crouch: 5, lean: -5 }],
    [0, CUT, "snap"],
    [0.06, DOWN, "snap"],
    [0.3, { ...DOWN, x: 3, crouch: 6 }],
    [0.58, { ...GUARD, x: 1, crouch: 3, fx: 15, fy: -21, sa: 0.1, bx: -5, by: -21, ffx: 9, fbx: -7 }],
    [0.86, { ...GUARD, x: -8 }]
  ],
  hits: [{ t: 0.06, stop: 0.14, shake: 0.18, amp: 2, push: 2.8, straw: 18 }],
  dust: [{ t: 0.06, x: 16, n: 7, dir: 1 }, { t: 0.06, x: -11, n: 4, dir: -1 }]
};
function onArc(s, r, a) {
  const lx = Math.cos(a) * r, ly = Math.sin(a) * r * s.sy, c = Math.cos(s.rot), n = Math.sin(s.rot);
  return [s.cx + lx * c - ly * n, s.cy + lx * n + ly * c];
}
function crescent(p, s, ta, L5, W3, age) {
  if (Math.abs(L5) < 0.02 || W3 < 0.3) return;
  const R = s.ramp, n = R.length, dir = Math.sign(L5), span = Math.abs(L5), c = Math.cos(s.rot), sn = Math.sin(s.rot), B3 = s.R + 2;
  p.shade(s.cx - B3, s.cy - B3, s.cx + B3, s.cy + B3, (x, y, out) => {
    const dx = x - s.cx, dy = y - s.cy, lx = dx * c + dy * sn, ly = (-dx * sn + dy * c) / s.sy, r = Math.hypot(lx, ly);
    if (r > s.R + 0.5 || r < s.R - W3 - 1) return;
    let u = dir * (Math.atan2(ly, lx) - ta) % TAU;
    if (u < 0) u += TAU;
    if (u > span) return;
    const v = u / span, w = W3 * Math.pow(Math.sin(Math.PI * Math.pow(v, 2.2)), 0.6);
    if (w < 0.35) return;
    const q = (s.R - r) / w;
    if (q < 0 || q > 1) return;
    const ci = q < 0.22 && age < 0.5 ? 0 : Math.round(q * (n - 1) * 0.75 + age * 2.4 - v * 0.8 + 0.4);
    out.c = R[n - 1 - clamp(ci, 0, n - 1)];
    out.a = Math.min(1, v / 0.4);
  });
  for (let u = 0; u <= span; u += 0.3) {
    const [x, y] = onArc(s, s.R - W3 * 0.4, ta + dir * u);
    p.glow(x, y, 5 + W3, R[n - 3], 0.22 * (1 - age) * (u / span));
  }
}
function drawSlash(p, s, t) {
  const u = t - s.t0;
  if (u < 0) return;
  const span = s.a1 - s.a0, head3 = ease.outExpo(clamp(u / s.sweep)), tail = smooth(s.sweep + s.hold, s.sweep + s.hold + s.trail, u);
  const age = clamp(u / (s.sweep + s.hold + s.trail));
  if (tail < 1) crescent(p, s, s.a0 + span * tail, span * (head3 - tail), s.W * (1 - tail * 0.55), age);
  const th = 0.7 * (1 - clamp((u - s.sweep - s.hold) / (s.trail + 0.2)));
  if (tail > 0.02 && th > 0)
    for (let k = 0; k <= tail; k += 0.6 / (Math.abs(span) * s.R)) {
      const [x, y] = onArc(s, s.R - 0.5, s.a0 + span * k);
      p.dot(x, y, s.ramp[1], th * (0.4 + 0.6 * k));
    }
}
function tipOf(s) {
  const [x, y] = onArc(s, s.R - s.W * 0.3, s.a1), [x2, y2] = onArc(s, s.R - s.W * 0.3, s.a1 + Math.sign(s.a1 - s.a0) * 0.05);
  const l = Math.hypot(x2 - x, y2 - y) || 1;
  return { x, y, dx: (x2 - x) / l, dy: (y2 - y) / l };
}
function create5(o) {
  const C = fit(o.palette, 7), Rg = new Rng(o.seed), ps = new Particles({ rng: Rg, ground: () => 0, sparks: o.sparks });
  const R04 = o.radius, a0 = -2.55, a1 = 0.95;
  const A2 = { cx: 6, cy: -26, R: R04, sy: 0.6, rot: -0.38, a0, a1, W: 12, t0: 0, sweep: 0.06, hold: 0.06, trail: 0.24, ramp: C };
  const E = { ...A2, R: R04 * (33 / 42), W: R04 * (4.5 / 42), a0: a0 + (a1 - a0) * 0.1, a1: a1 - (a1 - a0) * (0.15 / 3.5), t0: 0.017, hold: 0.03, trail: 0.2, ramp: C.slice(0, 6) };
  const tip = tipOf(A2);
  let t = 0, landed = false;
  return {
    update(dt) {
      t += dt;
      if (!landed && t >= A2.sweep) {
        landed = true;
        for (let i = 0; i < 10; i++) {
          const a = Math.atan2(tip.dy, tip.dx) + Rg.range(-0.5, 0.5), sp = Rg.range(150, 400);
          ps.spawn(P.SPARK, tip.x, tip.y, Math.cos(a) * sp, Math.sin(a) * sp, Rg.range(0.12, 0.35));
        }
        for (let i = 0; i < 16; i++) {
          const a = a0 + (a1 - a0) * Rg.range(0.3, 1), [x, y] = onArc(A2, A2.R, a);
          const ox = x - A2.cx, oy = y - A2.cy, l = Math.hypot(ox, oy) || 1, sp = Rg.range(30, 100);
          ps.spawn(P.MOTE, x, y, ox / l * sp, oy / l * sp - 10, Rg.range(0.25, 0.55), C[4 + Rg.int(0, 1)], 0.6);
        }
      }
      ps.update(dt);
    },
    draw(p) {
      drawSlash(p, E, t);
      drawSlash(p, A2, t);
      const g = t - A2.sweep * 0.6;
      if (g > 0 && g < 0.22) sparkle(p, tip.x, tip.y, 9 * ease.outBack(Math.min(1, g / 0.05)) * (1 - g / 0.22), C[5], C[3], 0.6);
      if (t < 0.3) {
        const [x, y] = onArc(A2, A2.R - 4, A2.a0 + (A2.a1 - A2.a0) * ease.outExpo(clamp(t / A2.sweep)));
        p.glow(x, y, 40, C[3], 0.5 * (1 - t / 0.3));
      }
      ps.draw(p);
    }
  };
}

// vendor/pixelfx/src/fx/holy/divine-shield.js
var divine_shield_exports = {};
__export(divine_shield_exports, {
  act: () => act3,
  draw: () => draw2,
  drawBack: () => drawBack,
  meta: () => meta7
});

// vendor/pixelfx/src/fx/holy/_lib.js
var GOLD = ["#3b1d2a", "#7a3a2c", "#c4652e", "#f0a040", "#ffd25e", "#fff0a0", "#fffbe0", "#ffffff"];
var SHAPES = /* @__PURE__ */ new WeakMap();
function shapeOf(A2) {
  let s = SHAPES.get(A2.mask);
  if (s && s.x === A2.x && s.y === A2.y) return s;
  const m = A2.mask, inside = (i, j) => i >= 0 && j >= 0 && i < m.w && j < m.h && m.data[j * m.w + i] > 0;
  const edge = [], out = [];
  for (let j = -1; j <= m.h; j++)
    for (let i = -1; i <= m.w; i++) {
      const nb = inside(i - 1, j) + inside(i + 1, j) + inside(i, j - 1) + inside(i, j + 1);
      if (inside(i, j)) {
        if (nb < 4) edge.push([A2.x + i, A2.y + j]);
      } else if (nb) out.push([A2.x + i, A2.y + j]);
    }
  s = { x: A2.x, y: A2.y, edge, out, top: A2.y, bottom: A2.y + m.h, at: (x, y) => inside(Math.floor(x) - A2.x, Math.floor(y) - A2.y) };
  SHAPES.set(A2.mask, s);
  return s;
}
function oval(p, cx, cy, rx, ry, c, a = 1, keep2 = null) {
  if (rx < 0.5) return;
  const n = Math.ceil(Math.max(rx, ry) * TAU * 1.5) + 6, fc = typeof c === "function", fa = typeof a === "function";
  for (let j = 0; j < n; j++) {
    const g = j / n * TAU;
    if (keep2 && !keep2(g)) continue;
    p.dot(cx + Math.cos(g) * rx, cy + Math.sin(g) * ry, fc ? c(g) : c, fa ? a(g) : a);
  }
}

// vendor/pixelfx/src/fx/holy/divine-shield.js
var meta7 = {
  name: "Divine shield",
  desc: "A bubble of gold light round the character: a bright rim and a thin gold film, meridians turning like a slow globe, a sheen sweeping across and sparkles winking on it.",
  tags: ["holy", "shield", "bubble", "barrier", "buff", "character", "loop"],
  size: [88, 84],
  origin: [44, 68],
  duration: 2.4,
  loop: true,
  fps: 30,
  bg: "ground",
  actor: 2,
  options: { palette: GOLD, radius: 29, seed: 8 }
};
var BRACE = { turn: 0.7, crouch: 3, lean: 1, fx: 5, fy: -33, bx: 10, by: -20, ffx: 4, fbx: -2 };
var act3 = {
  onBody: true,
  poses: [
    [0, BRACE],
    [0.6, { ...BRACE, crouch: 4 }],
    [1.2, { ...BRACE, fy: -35, crouch: 3 }],
    [1.8, { ...BRACE, crouch: 4 }],
    [2.4, BRACE]
  ]
};
var CY = -22;
var TILT = 0.34;
var N = 4;
var FLOOR_SY = 0.26;
function onSphere(r, lat, lon) {
  const X = r * Math.cos(lat) * Math.sin(lon), Y2 = r * Math.sin(lat), Z = r * Math.cos(lat) * Math.cos(lon);
  return [X, CY - (Y2 * Math.cos(TILT) - Z * Math.sin(TILT)), Y2 * Math.sin(TILT) + Z * Math.cos(TILT)];
}
var sheen = (t, T) => -1.7 + 3.4 * clamp(t / T % 1 / 0.55);
function lattice(p, t, o, back) {
  const C = fit(o.palette, 8), r = o.radius, T = meta7.duration, phi = t / T * (Math.PI / N), sw = sheen(t, T), seen = /* @__PURE__ */ new Map();
  const dot2 = (x, y, z) => {
    if (z < 0 !== back) return;
    const key = Math.floor(x) * 1e3 + Math.floor(y), f = Math.abs(z) / r, q = (x - (y - CY)) / (r * 1.414), hot = Math.abs(q - sw) < 0.12 ? 1 : 0, v = seen.get(key);
    if (!v || f < v[2]) seen.set(key, [x, y, f, hot || (v ? v[3] : 0)]);
  };
  for (let k = 0; k < 2 * N; k++) {
    const lon = phi + k * Math.PI / N;
    for (let lat = -Math.PI / 2; lat <= Math.PI / 2; lat += 0.7 / r) dot2(...onSphere(r, lat, lon));
  }
  for (let lon = 0; lon < TAU; lon += 0.7 / r) dot2(...onSphere(r, 0, lon));
  for (const [x, y, f, hot] of seen.values()) {
    if (back) p.blend(x, y, C[4], 0.32);
    else if (hot) p.px(x, y, WHITE);
    else if (f < 0.4) p.px(x, y, C[6]);
    else p.blend(x, y, f < 0.7 ? C[6] : C[5], f < 0.7 ? 0.8 : 0.55);
  }
}
function film(p, t, o, back) {
  const C = fit(o.palette, 8), r = o.radius, sw = sheen(t, meta7.duration);
  p.each(-r - 1, CY - r - 1, r + 1, CY + r + 1, (x, y, sx, sy) => {
    const d = Math.hypot(x, y - CY) / r;
    if (d >= 1) return;
    const q = (x - (y - CY)) / (r * 1.414), hot = Math.max(0, 1 - Math.abs(q - sw) / 0.22);
    const a = (back ? 0.07 : 0.03) + 0.26 * Math.pow(d, 6) + 0.2 * hot * (back ? 0.3 : 1);
    p.blendPx(sx, sy, hot > 0.5 && !back ? C[6] : C[5], a);
  });
}
function drawBack(p, t, o) {
  const C = fit(o.palette, 8), r = o.radius, rf = Math.sqrt(r * r - CY * CY);
  film(p, t, o, true);
  lattice(p, t, o, true);
  oval(p, 0, 0, rf, rf * FLOOR_SY, C[5], 0.8, (g) => Math.sin(g) < 0);
  p.glow(0, CY, r * 1.1, C[4], 0.14);
}
function draw2(p, t, o) {
  const C = fit(o.palette, 8), r = o.radius, T = meta7.duration, rf = Math.sqrt(r * r - CY * CY), A2 = o.actor;
  if (A2) for (const [x, y] of shapeOf(A2).out) p.light(x, y, C[5], 0.3);
  film(p, t, o, false);
  lattice(p, t, o, false);
  const sw = sheen(t, T);
  for (let j = 0, n = Math.ceil(r * TAU * 1.4); j < n; j++) {
    const g = j / n * TAU, x = Math.cos(g) * r, y = CY + Math.sin(g) * r, q = (x - (y - CY)) / (r * 1.414);
    const lit = Math.cos(g + 2.36), hot = Math.abs(q - sw) < 0.15;
    p.dot(x, y, hot || lit > 0.75 ? WHITE : lit > -0.2 ? C[6] : C[5], 1);
    p.dot(Math.cos(g) * (r - 1), CY + Math.sin(g) * (r - 1), C[4], 0.35 + 0.3 * lit);
  }
  p.glowRing(0, CY, r, 6, C[4], 0.32);
  const phi = t / T * (Math.PI / N);
  for (let k = 0; k < 2 * N; k++) {
    const [x, y, z] = onSphere(r, 0, phi + k * Math.PI / N);
    if (z < r * 0.15) continue;
    p.px(x, y, WHITE);
    if (z > r * 0.45) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) p.blend(x + dx, y + dy, C[6], 0.7);
    p.glow(x, y, 4, C[5], 0.3);
  }
  const [px0, py0] = onSphere(r, Math.PI / 2, 0);
  sparkle(p, px0, py0, 2 + Math.round(1.5 + 1.5 * Math.sin(t / T * TAU * 2)), WHITE, C[6], 0.45);
  for (const off of [0, Math.PI]) {
    const g = t / T * TAU + off + 0.8;
    sparkle(p, Math.cos(g) * r, CY + Math.sin(g) * r, 2, WHITE, C[6], 0.4);
  }
  for (let g = 3.55; g < 4.2; g += 0.04) p.px(Math.cos(g) * r * 0.74, CY + Math.sin(g) * r * 0.74, g > 3.7 && g < 4.05 ? WHITE : C[6]);
  p.px(Math.cos(3.4) * r * 0.62, CY + Math.sin(3.4) * r * 0.62, WHITE);
  for (let g = 0.45; g < 0.8; g += 0.05) p.dot(Math.cos(g) * r * 0.8, CY + Math.sin(g) * r * 0.8, C[5], 0.6);
  oval(p, 0, 0, rf, rf * FLOOR_SY, (g) => Math.sin(g) > 0.6 ? WHITE : C[6], 1, (g) => Math.sin(g) >= 0);
  for (let i = -2; i <= 2; i++) p.glow(i * rf * 0.5, 0, 12, C[4], 0.18);
  cycle(t, T, 9, o.seed, (g) => g.range(0.35, 0.6), (age, life, R) => {
    const [x, y, z] = onSphere(r, R.range(-1.2, 1.3), R.range(0, TAU) + phi), k = Math.sin(age / life * Math.PI);
    if (z < 0) return;
    sparkle(p, x, y, 1 + 2.5 * k * R.range(0.6, 1), WHITE, C[6], 0.45 * k);
  });
  cycle(t, T, 12, o.seed + 1, (g) => g.range(1.2, 2.2), (age, life, R) => {
    const x0 = R.range(-0.7, 0.7) * r, u = age / life, x = x0 + Math.sin(u * 6 + R.range(0, 6)) * 2, y = CY + r * 0.75 - u * r * 1.4;
    if (Math.hypot(x, y - CY) > r - 2) return;
    p.dot(x, y, u < 0.5 ? C[6] : C[5], Math.sin(u * Math.PI));
    p.light(x, y, C[5], 0.4 * Math.sin(u * Math.PI));
  });
}

// vendor/pixelfx/src/fx/impacts/ground-slam.js
var ground_slam_exports = {};
__export(ground_slam_exports, {
  create: () => create6,
  meta: () => meta8
});

// vendor/pixelfx/src/fx/impacts/_lib.js
var SOOT6 = hex("#0d0a12");
var OUTLINE4 = hex("#1a1422");
var LIGHT2 = Math.atan2(-1, -1);
function stone4(c) {
  c = hex(c);
  return { light: mix(scale(c, 1.35), WHITE, 0.08), body: c, shade: scale(c, 0.64), dust: mix(scale(c, 1.2), rgb(150, 140, 150), 0.3), lip: mix(scale(c, 1.55), WHITE, 0.12) };
}
function star(p, x, y, list, sc, th, [rim, body3, inner, core], a = 1, heart = 2.4) {
  for (let pass = 0; pass < 3; pass++)
    for (const s of list) {
      const c = Math.cos(s.a), sn = Math.sin(s.a), L5 = s.len * sc;
      for (let d = 0; d <= L5; d += 0.5) {
        if (pass === 2 && d > L5 * 0.55) break;
        const hw0 = s.w * th * (1 - d / L5) * Math.min(1, 0.5 + d / 3);
        const hw = pass === 0 ? hw0 + 0.8 : pass === 1 ? hw0 : hw0 * 0.45;
        const col = pass === 0 ? rim : pass === 1 ? d < L5 * 0.35 ? inner : body3 : core;
        for (let o = -hw; o <= hw; o += 0.5) p.dot(x + c * d - sn * o, y + sn * d + c * o, col, a);
      }
    }
  const r = heart * sc * Math.sqrt(th);
  p.circle(x, y, r + 0.8, inner, a);
  p.circle(x, y, r, core, a);
}
function walk(R, x, y, a, L5, { jit = 0.55, steer = 0.45, step = [2, 4], maxY = Infinity, d0 = 0 } = {}) {
  const pts = [[x, y, d0]];
  let d = 0, cur = a;
  while (d < L5 - 0.01) {
    const s = Math.min(L5 - d, R.range(step[0], step[1]));
    cur += R.range(-jit, jit) + (a - cur) * steer;
    x += Math.cos(cur) * s;
    y = clamp(y + Math.sin(cur) * s, 0.5, maxY);
    d += s;
    pts.push([x, y, d0 + d]);
  }
  return pts;
}
function makeCracks(R, n, { len: len2 = [14, 40], dive = 0.85, maxY = 22, forks = 0.5, x0 = [1, 5] } = {}) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const side = i % 2 ? 1 : -1, dip = 0.06 + Math.pow(R.next(), 1.7) * dive, L5 = R.range(len2[0], len2[1]) * (1 - 0.5 * dip / (dive + 0.06));
    const a = side > 0 ? dip : Math.PI - dip, pts = walk(R, side * R.range(x0[0], x0[1]), R.range(0.5, 1.5), a, L5, { maxY });
    const c = { pts, len: L5, t0: R.range(0, 0.035), kids: [] };
    for (let j = 2; j < pts.length - 1; j++)
      if (R.chance(forks * 0.4)) {
        const [fx, fy, fd] = pts[j];
        c.kids.push(walk(R, fx, fy, a + R.sign() * R.range(0.45, 1), R.range(3, 9) * (1 - 0.5 * j / pts.length), { maxY, d0: fd, jit: 0.7, step: [1.5, 3] }));
      }
    out.push(c);
  }
  return out;
}
function drawCracks(p, cracks3, g, heat2, hot, dark, lip, k = 1) {
  if (k <= 0) return;
  const col = (d) => {
    const h = heat2(d);
    return h > 0.75 ? hot[0] : h > 0.5 ? hot[1] : h > 0.3 ? hot[2] : h > 0.12 ? hot[3] : dark;
  };
  for (const c of cracks3) {
    const G3 = g(c);
    if (G3 <= 0) continue;
    for (const path2 of [c.pts, ...c.kids]) {
      for (let i = 1; i < path2.length; i++) {
        const [x0, y0, d0] = path2[i - 1], [x1, y1, d1] = path2[i];
        if (d0 >= G3) break;
        const f = d1 > G3 ? (G3 - d0) / (d1 - d0) : 1, ex = x0 + (x1 - x0) * f, ey = y0 + (y1 - y0) * f;
        p.line(x0, y0 + 1, ex, ey + 1, lip, (u) => rand(Math.round(x0 + (ex - x0) * u), Math.round(y0 + (ey - y0) * u), 5) < 0.3 ? k * 0.8 : 0);
        p.line(x0, y0, ex, ey, (u) => col(d0 + (d1 - d0) * f * u), k);
        const h = heat2(d0);
        if (h > 0.12) p.glow((x0 + ex) / 2, (y0 + ey) / 2, 4 + h * 4, hot[2], 0.22 * h * k);
      }
    }
  }
}
function frontCrescent(p, x, dir, h, w, cols, k = 1) {
  if (h < 1 || w < 0.3 || k <= 0) return;
  const ry = h * 0.8, cy = -h * 0.2, rx = Math.max(2, h * 0.55);
  const x0 = dir > 0 ? x - rx - w - 1 : x - 1, x1 = dir > 0 ? x + 1 : x + rx + w + 1;
  p.shade(x0, -h - 1, x1, 0, (px, py, out) => {
    if (py > 0) return;
    const ey = (py - cy) / ry;
    if (ey <= -1 || ey >= 1) return;
    const e2 = 1 - ey * ey, edge = rx * Math.sqrt(e2) - rx, wt = w * Math.pow(e2, 0.45), q = (edge - (px - x) * dir) / Math.max(0.5, wt);
    if (q < 0 || q > 1) return;
    out.c = q < 0.28 ? cols[0] : q < 0.62 ? cols[1] : cols[2];
    out.a = k * (ey < -0.8 ? 0.7 : 1) * (q > 0.7 ? 1.25 - q * 0.8 : 1);
  });
}
var rockShape = (R, n = 6) => Array.from({ length: n }, () => R.range(0.7, 1.12));
function rock4(p, b, st) {
  const r = 0.75 + b.s * 0.8, n = b.pts.length, fade = Math.min(1, b.life / 0.5), ca = Math.cos(b.a), sa = Math.sin(b.a);
  p.shade(b.x - r - 2, b.y - r - 2, b.x + r + 2, b.y + r + 2, (x, y, out) => {
    const dx = x - b.x, dy = y - b.y, u = dx * ca + dy * sa, v = -dx * sa + dy * ca, d = Math.hypot(u, v);
    let ang = Math.atan2(v, u);
    if (ang < 0) ang += TAU;
    const f = ang / TAU * n, i = Math.floor(f) % n, w = f - Math.floor(f), edge = r * (b.pts[i] * (1 - w) + b.pts[(i + 1) % n] * w);
    if (d > edge + 0.85) return;
    out.a = fade;
    if (d > edge) return OUTLINE4;
    const lit = Math.cos((i + 0.5) / n * TAU + b.a - LIGHT2);
    if (d < edge * 0.42) return lit > 0.55 ? st.light : st.body;
    return lit > 0.35 ? st.light : lit < -0.4 ? st.shade : st.body;
  });
}

// vendor/pixelfx/src/fx/impacts/ground-slam.js
var meta8 = {
  name: "Ground slam",
  desc: "Something lands hard: the floor flashes and cracks, two crescent shock waves race out along it, a dust wave and a tall dust cloud rise, rocks erupt, bounce and settle.",
  tags: ["impact", "ground", "slam", "shockwave", "quake", "rocks", "dust", "one-shot"],
  size: [288, 208],
  origin: [144, 164],
  duration: 3.2,
  loop: false,
  fps: 30,
  bg: "ground",
  options: { palette: ["#2a1712", "#5e2c1c", "#a4502a", "#e8893a", "#ffc764", "#fff0b4", "#ffffff"], stone: "#4a3f69", reach: 104, seed: 5 }
};
var WAVE = 0.6;
function crater(p, st, hot, C, k) {
  for (let x = -12; x <= 11; x++) {
    const q = Math.abs(x + 0.5) / 12, dep = Math.round(2.6 * (1 - q * q));
    if (q < 0.84) {
      for (let y = 0; y < dep; y++) p.dot(x, y, SOOT6, k);
      p.dot(x, dep, hot > 0.5 ? C[5] : hot > 0.2 ? C[4] : st.lip, k);
    } else {
      p.dot(x, -1, q > 0.93 ? st.light : st.lip, k);
      if (q < 0.9) p.dot(x, -2, st.light, k * 0.8);
    }
  }
}
function create6(o) {
  const C = fit(o.palette, 7), st = stone4(o.stone), REACH2 = o.reach, R = new Rng(o.seed), floor = () => 0, D9 = meta8.duration;
  const ps = new Particles({ rng: R, ground: floor, sparks: [C[6], C[5], C[4], C[3]] });
  const bits = new Bits({ ground: floor }), lights = new Lights(), HOT2 = [WHITE, C[5], C[4], C[3]];
  const dustLit = mix(st.dust, WHITE, 0.2), cracks3 = makeCracks(R, 10, { len: [22, 58], dive: 0.55, maxY: 22, forks: 0.7, x0: [2, 9] });
  const front = (t2) => 7 + (REACH2 - 7) * ease.outCubic(clamp((t2 - 0.015) / WAVE));
  const heat2 = (t2) => Math.pow(clamp(1 - t2 / 0.8), 1.4);
  const crest = (u) => [6 + 28 * Math.pow(1 - u, 0.75), 1.5 + 5 * Math.pow(1 - u, 0.9)];
  const burst2 = [
    { a: -0.07, len: R.range(34, 40), w: 1.9 },
    { a: Math.PI + 0.07, len: R.range(34, 40), w: 1.9 },
    { a: -0.42 + R.range(-0.08, 0.08), len: R.range(15, 20), w: 1.5 },
    { a: -Math.PI + 0.42 + R.range(-0.08, 0.08), len: R.range(15, 20), w: 1.5 },
    { a: -Math.PI / 2 + R.range(-0.15, 0.15), len: R.range(18, 24), w: 1.7 },
    { a: -1.05 + R.range(-0.1, 0.1), len: R.range(10, 14), w: 1.2 },
    { a: -Math.PI + 1.05 + R.range(-0.1, 0.1), len: R.range(10, 14), w: 1.2 }
  ];
  const embers = [];
  for (const c of cracks3)
    for (const [x, y, d] of c.pts) if (d > 3 && d < 32 && R.chance(0.25)) embers.push({ x, y, d, life: R.range(0.8, 2.2), ph: R.range(0, TAU) });
  lights.add(0, -12, 96, C[4], 0.6, 0.6);
  lights.add(0, -4, 50, WHITE, 0.9, 0.14);
  for (let i = 0; i < 56; i++) {
    const low = i < 14, s = R.sign(), a = low ? s > 0 ? -R.range(0.04, 0.6) : Math.PI + R.range(0.04, 0.6) : -Math.PI / 2 + R.range(-1.15, 1.15);
    const sp = low ? R.range(150, 380) : R.range(200, 500);
    ps.spawn(P.SPARK, R.range(-4, 4), -1, Math.cos(a) * sp, Math.sin(a) * sp, low ? R.range(0.2, 0.5) : R.range(0.25, 0.65), WHITE, 1, low ? 0 : R.range(0, 0.05));
  }
  for (let i = 0; i < 20; i++) {
    const s = i < 3 ? 4 : R.int(1, 3), a = -Math.PI / 2 + R.range(-0.5, 0.5), sp = s > 3 ? R.range(110, 190) : R.range(170, 380) * (s > 2 ? 0.8 : 1);
    bits.add({ kind: B.CHUNK, x: R.range(-7, 7), y: -2, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 1, drag: 0.4, bounce: 0.38, life: R.range(1.9, 2.7), a: R.range(0, TAU), va: R.range(-14, 14), s, pts: rockShape(R), pvy: 0 });
  }
  for (let i = 0; i < 110; i++) {
    const u = R.range(-1, 1), a = -Math.PI / 2 + u * 0.65, sp = R.range(110, 380) * (1 - 0.35 * Math.abs(u));
    ps.spawn(P.GRIT, u * 6, -1, Math.cos(a) * sp, Math.sin(a) * sp, R.range(1, 2.2), R.pick([st.light, st.body, st.body, st.shade, st.shade, st.lip]), R.chance(0.35) ? 2 : 1);
  }
  for (let i = 0; i < 28; i++) {
    const core = i < 14, s = R.sign();
    ps.spawn(P.SMOKE, core ? R.range(-5, 5) : s * R.range(4, 12), -R.range(2, 10), core ? R.range(-12, 12) : s * R.range(14, 38), -R.range(50, 130) * (core ? 1 : R.range(0.3, 0.6)), R.range(1.9, 2.7), R.chance(0.35) ? dustLit : st.dust, core ? R.range(4.5, 9) : R.range(4, 7.5), R.range(0.02, 0.22), PF.BIG);
  }
  for (let i = 0; i < 10; i++) {
    const s = R.sign();
    ps.spawn(P.SMOKE, s * R.range(2, 14), -R.range(2, 6), s * R.range(20, 70), -R.range(4, 20), R.range(1.4, 2.3), st.dust, R.range(6, 9), R.range(0, 0.08), PF.BIG);
  }
  for (let i = 0; i < 26; i++)
    ps.spawn(P.FLAKE, R.range(-22, 22), -R.range(14, 80), R.range(-12, 12), R.range(-10, 4), R.range(1.2, 2), R.chance(0.5) ? st.lip : dustLit, R.range(0.5, 1.2), R.range(0.25, 1));
  let t = 0;
  const acc = [R.next(), R.next()];
  const ring3 = (p, back) => {
    const u = clamp((t - 0.015) / (WAVE + 0.1));
    if (t < 0.015 || u >= 0.9) return;
    band(
      p,
      0,
      0.5,
      front(t) + 1,
      0.16,
      Math.max(1, 4 * Math.pow(1 - u, 0.8)),
      u < 0.55 ? 1.1 : (0.9 - u) / 0.35,
      u < 0.35 ? [C[3], C[4], C[5], C[6]] : [st.body, st.light, C[4], C[5]],
      (g) => Math.sin(g) < 0 === back,
      t < 0.09
    );
  };
  const fronts = (p) => {
    const u = clamp((t - 0.03) / (WAVE + 0.16));
    if (t < 0.03 || u >= 1) return;
    const fr = front(t), [h, w] = crest(u), k = u < 0.7 ? 1 : (1 - u) / 0.3;
    const cols = u < 0.14 ? [WHITE, C[6], C[5]] : u < 0.34 ? [C[6], C[5], C[4]] : u < 0.55 ? [C[5], C[4], st.lip] : [st.lip, st.light, st.dust];
    for (const s of [-1, 1]) {
      frontCrescent(p, s * fr, s, h, w, cols, k);
      p.glow(s * fr, -h * 0.3, 8 + h * 0.7, C[4], 0.5 * (1 - u) * k);
    }
  };
  return {
    update(dt) {
      t += dt;
      const u = clamp((t - 0.015) / WAVE);
      if (u > 0 && u < 1) {
        const fr = front(t), [h] = crest(u);
        for (let k = 0; k < 2; k++) {
          const s = k ? 1 : -1;
          for (acc[k] += dt * 120 * (1 - u * 0.7); acc[k] > 1; acc[k]--) {
            ps.spawn(P.SMOKE, s * (fr - R.range(1, 7)), -R.range(0.5, 3), s * R.range(15, 70) * (1 - u), -R.range(2, 12), R.range(1, 2.1), R.chance(0.3) ? dustLit : st.dust, R.range(2.5, 6.5) * (1 - 0.4 * u), 0, PF.BIG);
            if (R.chance(0.5)) ps.spawn(P.DUST, s * (fr - R.range(0, 3)), -R.range(0.3, 0.9) * h, s * R.range(-15, 25), -R.range(8, 35), R.range(0.3, 0.6), R.chance(0.5) ? dustLit : st.dust, R.range(1.2, 2.4));
            if (R.chance(0.4)) ps.spawn(P.GRIT, s * fr, -1, s * R.range(10, 60), -R.range(40, 140) * (1 - u), R.range(0.5, 1), R.pick([st.light, st.body, st.lip]), 1);
            if (u < 0.45 && R.chance(0.2)) ps.spawn(P.SPARK, s * fr, -1, s * R.range(60, 200), -R.range(30, 160), R.range(0.12, 0.3));
          }
        }
      }
      for (const b of bits.list) b.pvy = b.vy;
      bits.update(dt);
      for (const b of bits.list)
        if (b.pvy > 70 && b.vy <= 0) {
          const n = b.pvy > 200 ? 3 : 2;
          for (let i = 0; i < n; i++) ps.spawn(P.DUST, b.x + R.range(-1.5, 1.5), -0.5, R.sign() * R.range(8, 35), -R.range(2, 16), R.range(0.3, 0.65), st.dust, R.range(1.3, 2.4) * (0.7 + b.s * 0.25));
          b.pvy = 0;
        }
      ps.update(dt);
      lights.update(dt);
    },
    drawBack(p) {
      const fade = 1 - smooth(D9 - 0.9, D9 - 0.15, t), H4 = heat2(t);
      if (t > 0.02) crater(p, st, H4, C, fade);
      drawCracks(p, cracks3, (c) => c.len * ease.outCubic(clamp((t - c.t0) / 0.1)), (d) => H4 * clamp(1.2 - d / 40), HOT2, SOOT6, st.light, fade);
      for (const e of embers) {
        const k = 1 - (t - 0.1) / e.life;
        if (t < 0.1 || k <= 0) continue;
        const f = 0.6 + 0.4 * Math.sin(t * 23 + e.ph);
        p.px(e.x, e.y, k * f > 0.55 ? C[5] : k * f > 0.25 ? C[4] : C[3]);
        p.glow(e.x, e.y, 4, C[4], 0.35 * k * f);
      }
      ring3(p, true);
      ps.draw(p, "back");
    },
    draw(p) {
      ring3(p, false);
      fronts(p);
      for (const b of bits.list) rock4(p, b, st);
      ps.draw(p, "front");
      if (t < 0.035) {
        p.ellipse(0, 0, 30, 4.5, (d) => d > 0.8 ? C[4] : d > 0.5 ? C[6] : WHITE);
        star(p, 0, -1, burst2, 1, 1, [C[4], C[6], WHITE, WHITE]);
      } else if (t < 0.07) star(p, 0, -1, burst2, 1.25, 0.5, [C[3], C[5], C[6], WHITE]);
      if (t < 0.14) p.glowLine(-80, 0, 80, 0, 10, C[5], 0.55 * (1 - t / 0.14));
      const H4 = heat2(t);
      if (H4 > 0) p.glow(0, 1, 46, C[4], 0.35 * H4);
      lights.draw(p);
    }
  };
}

// vendor/pixelfx/src/fx/impacts/hit-spark.js
var hit_spark_exports = {};
__export(hit_spark_exports, {
  create: () => create7,
  meta: () => meta9
});
var meta9 = {
  name: "Hit spark",
  desc: "The everyday hit: a sharp, lopsided cross flare with one long ray along the blow round a white diamond core, then a cone of sparks and hot chips that fall and bounce.",
  tags: ["impact", "hit", "spark", "combat", "directional", "one-shot"],
  size: [136, 80],
  origin: [44, 64],
  duration: 0.5,
  loop: false,
  fps: 30,
  bg: "ground",
  options: { palette: ["#4a1712", "#c9281f", "#f2561d", "#ff8a2a", "#ffe26b", "#fff3a6", "#ffffff"], height: 20, aim: 0.1, seed: 4 }
};
function ray(p, x, y, a, L5, w, C, from = 0) {
  const c = Math.cos(a), s = Math.sin(a);
  for (let d = from * L5; d <= L5; d += 0.5) {
    const u = d / L5, hw = w * Math.pow(1 - u, 1.6);
    const col = u < 0.3 ? WHITE : u < 0.62 ? C[5] : u < 0.88 ? C[4] : C[3];
    p.px(x + c * d, y + s * d, col);
    if (hw > 0.45) for (let o = 0.5; o <= hw; o += 0.5) for (const e of [-o, o]) p.px(x + c * d - s * e, y + s * d + c * e, u < 0.3 && o < 1 ? C[5] : C[4]);
  }
}
function diamond(p, x, y, r, C) {
  for (let dy = -r - 1; dy <= r + 1; dy++)
    for (let dx = -r - 1; dx <= r + 1; dx++) {
      const m = Math.abs(dx) + Math.abs(dy);
      if (m <= r) p.px(x + dx, y + dy, WHITE);
      else if (m === r + 1) p.px(x + dx, y + dy, C[3]);
    }
}
function create7(o) {
  const C = fit(o.palette, 7), R = new Rng(o.seed), X = 0, Y2 = -o.height, A2 = o.aim, floor = () => 0;
  const ps = new Particles({ rng: R, ground: floor, sparks: [C[6], C[5], C[4], C[2]] });
  const lights = new Lights();
  const tilt = R.range(-0.08, 0.08);
  const rays2 = [
    { a: A2 + tilt, L: R.range(33, 37), w: 2.2 },
    { a: A2 + Math.PI + tilt, L: R.range(8, 10), w: 2.2 },
    { a: A2 - Math.PI / 2 + tilt, L: R.range(15, 18), w: 2.6 },
    { a: A2 + Math.PI / 2 + tilt, L: R.range(10, 12), w: 2.3 },
    { a: A2 - Math.PI / 4 + tilt, L: R.range(5, 7), w: 1 }
  ];
  lights.add(X, Y2, 38, C[4], 0.35, 0.18);
  lights.add(X + Math.cos(A2) * 10, Y2 + Math.sin(A2) * 10, 22, C[5], 0.45, 0.1);
  lights.add(X, -2, 26, C[3], 0.22, 0.22);
  for (let i = 0; i < 9; i++) {
    const a = A2 + R.range(-0.6, 0.6) - 0.15, v = R.range(170, 360);
    ps.spawn(P.SPARK, X + 1, Y2, Math.cos(a) * v, Math.sin(a) * v - 40, R.range(0.25, 0.45), WHITE, 1, i > 6 ? R.range(0.01, 0.03) : 0);
  }
  for (let i = 0; i < 6; i++) {
    const a = A2 + R.range(-1.1, 0.5) - 0.3, v = R.range(70, 170);
    ps.spawn(P.GRIT, X + 1, Y2, Math.cos(a) * v, Math.sin(a) * v - R.range(30, 80), R.range(0.35, 0.45), R.pick([C[5], C[4], C[4], C[3]]), 1);
  }
  let t = 0;
  return {
    update(dt) {
      t += dt;
      ps.update(dt);
      lights.update(dt);
    },
    draw(p) {
      ps.draw(p);
      if (t < 0.025) {
        for (const r of rays2) ray(p, X, Y2, r.a, r.L, r.w, C);
        diamond(p, X, Y2, 4, C);
      } else if (t < 0.058) {
        for (const r of rays2) ray(p, X, Y2, r.a, r.L * 1.2, r.w * 0.55, C, 0.12);
        diamond(p, X, Y2, 3, C);
      } else if (t < 0.092) {
        const r = rays2[0];
        ray(p, X, Y2, r.a, r.L * 1.3, 0.6, [C[0], C[1], C[2], C[3], C[3], C[4]], 0.4);
      }
      const pop = Math.exp(-t / 0.045);
      if (pop > 0.02) {
        p.glow(X, Y2, 22, C[4], 0.3 * pop);
        p.glow(X, Y2, 7, WHITE, 0.15 * pop);
        p.glowLine(X, Y2, X + Math.cos(A2) * 26, Y2 + Math.sin(A2) * 26, 4, C[5], 0.25 * pop);
      }
      lights.draw(p);
    }
  };
}

// vendor/pixelfx/src/fx/impacts/blunt-hit.js
var blunt_hit_exports = {};
__export(blunt_hit_exports, {
  create: () => create8,
  meta: () => meta10
});
var meta10 = {
  name: "Blunt hit",
  desc: "A heavy, soft thud: a white-hot lumpy blob cools to cream in a warm pool of light, inked wedges jab out and snap back, a squashed ring of dust puffs swells and drifts, clods drop.",
  tags: ["impact", "hit", "blunt", "punch", "club", "thump", "dust", "comic", "one-shot"],
  size: [128, 88],
  origin: [64, 72],
  duration: 0.9,
  loop: false,
  fps: 30,
  bg: "ground",
  options: { palette: ["#1d1620", "#4a3a3c", "#7d6a66", "#b09c90", "#dccab4", "#f6ead2", "#ffffff"], warm: "#ffc98a", dust: "#b7a8a6", clod: "#6e5a5a", height: 22, seed: 9 }
};
var lump = (r, a, ph) => r * (1 + 0.15 * Math.sin(5 * a + ph) + 0.08 * Math.sin(9 * a + ph * 2.3));
function create8(o) {
  const C = fit(o.palette, 7), R = new Rng(o.seed), X = 0, Y2 = -o.height, PH = R.range(0, TAU), floor = () => 0;
  const WARM5 = hex(o.warm), DUST3 = hex(o.dust), st = stone4(o.clod);
  const lights = new Lights(), bits = new Bits({ ground: floor });
  lights.add(X, Y2, 48, WARM5, 0.6, 0.4);
  lights.add(X, Y2, 16, WHITE, 0.6, 0.07);
  lights.add(X, -2, 36, WARM5, 0.25, 0.4);
  const wedges = Array.from({ length: 9 }, (_, i) => ({ a: i / 9 * TAU + R.range(-0.2, 0.2), len: R.range(6, 15), w: R.range(3.2, 5), r0: R.range(13, 16), t0: R.range(0.015, 0.04), out: R.range(0.04, 0.06), back: R.range(0.09, 0.14) }));
  const puffs = Array.from({ length: 30 }, (_, i) => {
    const a = i / 30 * TAU + R.range(-0.12, 0.12), side = Math.abs(Math.cos(a)), v = R.range(40, 140) * (0.6 + 0.5 * side);
    return { x: X + Math.cos(a) * 9, y: Y2 + Math.sin(a) * 6, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.5, r: R.range(2.4, 6.2) * (0.75 + 0.35 * side), life: R.range(0.35, 0.85), max: 0, t0: R.range(0.03, 0.1), lift: R.range(4, 16) };
  });
  for (let i = 0; i < 5; i++)
    puffs.push({ x: X + R.range(-6, 6), y: Y2 - R.range(3, 6), vx: R.range(-30, 30), vy: -R.range(20, 45), r: R.range(3.5, 5.5), life: R.range(0.6, 0.85), max: 0, t0: R.range(0.05, 0.1), lift: R.range(14, 24) });
  for (const q of puffs) q.max = q.life;
  for (let i = 0; i < 5; i++) {
    const s = R.sign(), a = -Math.PI / 2 + s * R.range(0.5, 1.3), v = R.range(70, 140);
    bits.add({ kind: B.CHUNK, x: X + s * R.range(4, 8), y: Y2 + R.range(-3, 3), vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 1, drag: 0.6, bounce: 0.28, life: R.range(0.65, 0.85), a: R.range(0, TAU), va: s * R.range(8, 16), s: R.chance(0.4) ? 2 : 1, pts: rockShape(R), pvy: 0 });
  }
  const kicks = [];
  let t = 0;
  return {
    update(dt) {
      t += dt;
      for (const q of puffs) {
        if (t < q.t0) continue;
        q.life -= dt;
        q.vx -= q.vx * 4.5 * dt;
        q.vy -= q.vy * 4.5 * dt + (q.lift ?? 6) * dt;
        q.x += q.vx * dt;
        q.y += q.vy * dt;
      }
      for (const b of bits.list) b.pvy = b.vy;
      bits.update(dt);
      for (const b of bits.list)
        if (b.pvy > 60 && b.vy <= 0) {
          for (let i = 0; i < 2; i++) kicks.push({ x: b.x, y: -1, vx: R.sign() * R.range(8, 22), vy: -R.range(3, 10), r: R.range(1.2, 2), life: 0.4, max: 0.4, t0: 0 });
          b.pvy = 0;
        }
      for (const q of kicks) {
        q.life -= dt;
        q.vx -= q.vx * 4 * dt;
        q.vy -= q.vy * 4 * dt;
        q.x += q.vx * dt;
        q.y += q.vy * dt;
      }
      lights.update(dt);
    },
    draw(p) {
      for (const q of [...puffs, ...kicks]) {
        const k = q.life / q.max;
        if (t < q.t0 || k <= 0) continue;
        const r = q.r * (0.7 + (1 - k) * 0.85), a = Math.pow(k, 1.25) * Math.min(1, (t - q.t0) / 0.03), c = mix(DUST3, WARM5, clamp(1 - (t - 0.03) / 0.25) * 0.55);
        p.disc(q.x, q.y, r, c, (d) => 0.58 * a * (1 - d * d * 0.75));
        p.disc(q.x - r * 0.22, q.y - r * 0.32, r * 0.58, mix(c, WHITE, 0.55), (d) => 0.48 * a * (1 - d * d));
      }
      for (const b of bits.list) rock4(p, b, st);
      if (t < 0.058) {
        const f = t < 0.025 ? 0 : 1, R04 = f ? 13.5 : 11.5;
        p.shade(X - R04 * 1.4, Y2 - R04 * 1.4, X + R04 * 1.4, Y2 + R04 * 1.4, (x, y) => {
          const dx = x - X, dy = (y - Y2) * (f ? 1.25 : 1.1), d = Math.hypot(dx, dy), ro = lump(R04, Math.atan2(dy, dx), PH + f * 0.6);
          if (d > ro) return;
          const q = d / ro;
          return f === 0 ? q < 0.55 ? WHITE : q < 0.86 ? C[5] : C[4] : q < 0.3 ? WHITE : q < 0.72 ? C[5] : q < 0.9 ? C[4] : C[3];
        });
      }
      for (const w of wedges) {
        const u = t - w.t0;
        if (u < 0 || u > w.out + w.back) continue;
        const s = u < w.out ? ease.outCubic(u / w.out) : 1 - ease.inQuad((u - w.out) / w.back), L5 = w.len * s;
        if (L5 < 1.5) continue;
        const ca = Math.cos(w.a), sa = Math.sin(w.a), r0 = w.r0 + 2 * s, hw = w.w * (0.6 + 0.4 * s) / 2;
        const tip = [X + ca * r0, Y2 + sa * r0], end = [X + ca * (r0 + L5), Y2 + sa * (r0 + L5)], n = [-sa * hw, ca * hw];
        const wedge = (g) => [[tip[0] - ca * g, tip[1] - sa * g], [end[0] + n[0] * (1 + g * 0.45) + ca * g, end[1] + n[1] * (1 + g * 0.45) + sa * g], [end[0] - n[0] * (1 + g * 0.45) + ca * g, end[1] - n[1] * (1 + g * 0.45) + sa * g]];
        p.poly(wedge(1), C[1]);
        p.poly(wedge(0), u < w.out + 0.02 ? WHITE : C[5]);
      }
      const pop = Math.exp(-t / 0.06);
      if (pop > 0.02) p.glow(X, Y2, 28, WARM5, 0.5 * pop);
      lights.draw(p);
    }
  };
}

// vendor/pixelfx/src/fx/projectiles/arrow.js
var arrow_exports = {};
__export(arrow_exports, {
  draw: () => draw3,
  meta: () => meta11
});

// vendor/pixelfx/src/fx/projectiles/_lib.js
function beat(t, period, n, seed2, life, fn) {
  for (let i = 0; i < n; i++) {
    const L5 = typeof life === "function" ? life(rng(seed2, i, 911)) : life;
    for (let age = wrap(t - i * period / n + 1e-7, period); age < L5; age += period) fn(age, L5, rng(seed2, i), i);
  }
}

// vendor/pixelfx/src/fx/projectiles/arrow.js
var meta11 = {
  name: "Arrow",
  desc: "An arrow in flight: a steel broadhead catching the light, a wooden shaft, fletching fluttering in the wind, streaks of air peeling off its head and swirling off its feathers.",
  tags: ["projectile", "arrow", "bow", "medieval", "directional", "loop"],
  size: [112, 32],
  origin: [92, 16],
  duration: 0.6,
  loop: true,
  fps: 30,
  bg: "sky",
  options: {
    palette: ["#7a1f2c", "#b8323c", "#e8e2d6", "#ffffff"],
    wood: ["#3a2414", "#6e4422", "#a8723c", "#d8a868"],
    steel: ["#2e3648", "#5a6680", "#9aa6ba", "#dfe7f2"],
    wind: "#b8c8e8",
    seed: 3
  }
};
var HEAD = ["..LL....", "..sLLL..", "bbsSSSSW", "..dDDD..", "..DD...."];
var FLETCH = [
  ["AAa.........", ".aAAa.......", "..aaAAa.....", "nkkkkkkkkkkk", "..cCCc......", ".cCCc.......", "CCc........."],
  [".AAa........", "..aAAa......", "..aaAAAa....", "nkkkkkkkkkkk", "..cCCCc.....", "..cCCc......", ".CCc........"],
  ["AAAa........", "aAAa........", ".aaAAa......", "nkkkkkkkkkkk", "..ccCc......", "cCCc........", "CCc........."]
];
function draw3(p, t, o) {
  const PL = fit(o.palette, 4), W3 = fit(o.wood, 4), ST = fit(o.steel, 4), wind = hex(o.wind), S = o.seed, D9 = meta11.duration;
  const fr = Math.floor(t * 30 + 1e-6), ph = t / D9, left = -meta11.origin[0] + 2, LEN2 = 36;
  beat(t, D9, 9, S, (r) => r.range(0.14, 0.26), (age, life, r) => {
    const k = age / life, top = r.chance(0.5) ? -1 : 1, from = r.chance(0.6) ? -3 : -LEN2 + 6;
    const x0 = from - age * r.range(160, 240), len2 = r.range(8, 16) * (0.5 + k), y = 0.5 + top * (r.range(3, 5) + k * r.range(1, 2.5));
    if (x0 - len2 < left) return;
    const c = k < 0.4 ? wind : mix(wind, hex("#2a2540"), (k - 0.4) * 1.2);
    p.line(x0, y, x0 - len2, y, (u) => u < 0.25 && k < 0.4 ? mix(wind, WHITE, 0.5) : c, (u) => u < 0.65 ? 1 : (1 - u) / 0.35);
  });
  beat(t, D9, 6, S + 3, (r) => r.range(0.15, 0.25), (age, life, r) => {
    const k = age / life, cx = -LEN2 - 2 - age * r.range(100, 150), cy = 0.5 + r.sign() * r.range(2, 4), a = age * 30 + r.range(0, TAU), rr = 1.2 + k * 1.5;
    if (cx < left + 4) return;
    for (let i = 0; i < 4; i++) p.dot(cx + Math.cos(a + i * 0.5) * rr, cy + Math.sin(a + i * 0.5) * rr, wind, (1 - k) * (1 - i * 0.2));
  });
  p.line(-LEN2 + 11, 0, -7, 0, W3[2]);
  for (let x = -LEN2 + 14; x < -8; x += 6) p.px(x, 0, W3[3]);
  const pose3 = FLETCH[Math.floor(rand(fr, S) * 3)];
  p.sprite(pose3, { a: PL[2], A: PL[3], c: PL[0], C: PL[1], k: W3[1], n: W3[0] }, -LEN2, -3);
  p.sprite(HEAD, { L: ST[3], s: ST[2], S: ST[2], d: ST[0], D: ST[1], b: W3[0], W: WHITE }, -7, -2);
  const g = ph * 2 % 1;
  if (g < 0.25) sparkle(p, -5 + g * 16, -1, 1 + Math.round(2 * Math.sin(g / 0.25 * Math.PI)), WHITE, ST[3], 0.25);
}

// vendor/pixelfx/src/fx/arcane/blink-out.js
var blink_out_exports = {};
__export(blink_out_exports, {
  act: () => act4,
  actorAlpha: () => actorAlpha,
  create: () => create9,
  meta: () => meta12
});

// vendor/pixelfx/src/fx/arcane/_lib.js
var BAYER2 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
function shades(A2) {
  const s = new Uint8Array(A2.w * A2.h);
  for (let i = 0; i < s.length; i++) if (A2.mask.data[i]) s[i] = A2.pixels ? luma(A2.pixels[i]) < 0.24 ? 1 : luma(A2.pixels[i]) < 0.62 ? 2 : 3 : 2;
  return s;
}
function squeezed(p, A2, sh, sx, body3, edge, a = 1, dx = 0) {
  if (sx <= 0.02) return;
  const cx = A2.x + A2.w / 2, half = A2.w / 2 + 1;
  for (let y = 0; y < A2.h; y++)
    for (let x = Math.floor(cx - half * sx); x <= Math.ceil(cx + half * sx); x++) {
      const i = Math.round(cx + (x + 0.5 - cx) / sx - 0.5) - A2.x, v = i < 0 || i >= A2.w ? 0 : sh[y * A2.w + i];
      if (v) p.dot(x + dx, A2.y + y, v === 1 ? edge : body3, a);
    }
}

// vendor/pixelfx/src/fx/arcane/blink-out.js
var OUT2 = 0.32;
var SQUEEZE = 0.12;
var COLLAPSE = 0.08;
var POP = OUT2 + SQUEEZE + COLLAPSE;
var meta12 = {
  name: "Blink out",
  desc: "The caster crackles with gathering light, flashes white, squeezes into a line of light that collapses and pops away in sparks.",
  tags: ["arcane", "blink", "teleport", "vanish", "movement", "magic", "one-shot"],
  size: [136, 96],
  origin: [68, 80],
  duration: 1.6,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  options: { palette: PAL.arcane, seed: 11 }
};
var IN = { turn: 1, crouch: 4, fx: -2, fy: -25, bx: 2, by: -25, armsFront: true, ffx: 0, fbx: 2 };
var act4 = {
  onBody: true,
  poses: [
    [-0.36, READY],
    [-0.1, IN],
    [0.2, { ...IN, crouch: 5 }],
    [0.32, { ...IN, crouch: 0 }, "snap"],
    [1.6, { ...IN, crouch: 0 }]
  ]
};
var actorAlpha = (t) => t < OUT2 ? 1 : 0;
function create9(o) {
  const C = fit(o.palette, 8), R = new Rng(o.seed), A2 = o.actor, sh = shades(A2);
  const ps = new Particles({ rng: R, ground: () => 0, sparks: [WHITE, C[6], C[5], C[4]] }), lights = new Lights();
  const mx = A2.x + A2.w / 2, my = A2.y + A2.h * 0.55, COLS = [WHITE, C[6], C[6], C[5], C[4]];
  const inside = (x, y) => x >= 0 && y >= 0 && x < A2.w && y < A2.h && A2.mask.data[y * A2.w + x];
  let t = 0, out = false, popped = false;
  return {
    update(dt) {
      t += dt;
      if (t < OUT2 - 0.04 && R.chance(0.7)) {
        const a = R.range(0, TAU), D9 = R.range(22, 44), T = R.range(0.12, 0.18), v = D9 * 3 / (Math.exp(3 * T) - 1);
        const x = mx + Math.cos(a) * D9, y = Math.min(-2, my + Math.sin(a) * D9), l = Math.hypot(x - mx, y - my) || 1;
        ps.spawn(P.STREAK, x, y, (mx - x) / l * v, (my - y) / l * v, T, R.chance(0.5) ? C[6] : C[5]);
      }
      if (!out && t >= OUT2) {
        out = true;
        lights.add(mx, my - 6, 54, C[5], 0.9, 0.3);
        lights.add(mx, my, 26, WHITE, 0.8, 0.1);
      }
      if (!popped && t >= POP) {
        popped = true;
        lights.add(mx, my - 6, 58, C[5], 0.9, 0.35);
        lights.add(mx, my, 24, WHITE, 0.9, 0.08);
        for (let i = 0; i < 110; i++) {
          const y = A2.y + R.range(2, A2.h - 2), s = R.sign();
          ps.spawn(P.EMBER, mx + R.range(-1, 1), y, s * R.range(25, 105), R.range(-70, 10), R.range(0.5, 0.95), R.pick(COLS), R.chance(0.3) ? 2 : 1);
        }
        for (let i = 0; i < 18; i++) {
          const a = R.range(0, TAU), sp = R.range(80, 240);
          ps.spawn(P.SPARK, mx, my, Math.cos(a) * sp, Math.sin(a) * sp - 40, R.range(0.2, 0.5));
        }
        for (let i = 0; i < 14; i++) {
          const a = R.range(0, TAU), sp = R.range(20, 110);
          ps.spawn(i % 2 ? P.STAR : P.MOTE, mx, my, Math.cos(a) * sp, Math.sin(a) * sp * 0.8 - 20, R.range(0.4, 0.9), R.pick([WHITE, C[6], C[5]]), R.range(0.8, 1.8));
        }
      }
      ps.update(dt);
      lights.update(dt);
    },
    drawBack(p) {
      if (t > POP && t < POP + 0.6) {
        const k2 = 0.5 * (1 - (t - POP) / 0.6);
        for (let y = 0; y < A2.h; y++) for (let x = 0; x < A2.w; x++) if (sh[y * A2.w + x]) p.blend(A2.x + x, A2.y + y, sh[y * A2.w + x] === 1 ? C[3] : C[4], k2);
      }
      const k = (t - POP) / 0.5;
      if (k >= 0 && k < 1) band(p, 0, 0, 4 + 30 * ease.outCubic(k), 0.2, Math.max(1, 3 * (1 - k)), 1.15 - k, [C[3], C[5], C[6], WHITE], (g) => Math.sin(g) < 0, k < 0.25);
      if (t < POP + 0.3) p.glow(0, -1, 26, C[5], 0.3 * (t < OUT2 ? t / OUT2 : 1 - clamp((t - POP) / 0.3)));
    },
    draw(p) {
      const f = Math.floor(t * 30);
      if (t < OUT2) {
        const k2 = t / OUT2;
        for (let y = 0; y < A2.h; y++)
          for (let x = 0; x < A2.w; x++) {
            if (inside(x, y)) {
              p.light(A2.x + x, A2.y + y, C[6], k2 * k2 * (sh[y * A2.w + x] === 1 ? 0.3 : 0.75));
            } else if ((inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1)) && rand(x, y, f) < 0.25 + 0.65 * k2)
              p.px(A2.x + x, A2.y + y, k2 > 0.6 && rand(x, y, 7) < 0.5 ? WHITE : C[6]);
          }
        p.glow(mx, my, 30, C[5], 0.5 * k2);
      } else if (t < OUT2 + 0.05) {
        squeezed(p, A2, sh, 1, WHITE, C[6]);
        p.glow(mx, my, 40, C[5], 0.8);
      } else if (t < OUT2 + SQUEEZE) {
        const q = ease.inCubic((t - OUT2 - 0.05) / (SQUEEZE - 0.05));
        squeezed(p, A2, sh, 1 - q, WHITE, C[6]);
        p.glow(mx, my, 34, C[5], 0.8);
      } else if (t < POP) {
        const q = (t - OUT2 - SQUEEZE) / COLLAPSE, hh = (A2.h / 2 + 2) * (1 - ease.inQuad(q));
        for (let y = -hh - 3; y <= hh + 3; y++) p.dot(mx, my + y, Math.abs(y) < hh ? WHITE : C[6], Math.abs(y) < hh ? 1 : 0.7);
        if (hh > 4) for (let y = -hh * 0.7; y <= hh * 0.7; y++) p.dot(mx - 1, my + y, C[5], 0.6), p.dot(mx + 1, my + y, C[5], 0.6);
        p.glow(mx, my, 30, C[5], 0.9);
        p.glow(mx, my, 8, WHITE, 0.5);
      }
      if (t >= POP && t < POP + 0.22) {
        const q = (t - POP) / 0.22;
        flare(p, mx, my, 22 * Math.pow(1 - q, 1.5) + 2, 1 - q, C);
        if (q < 0.3) p.circle(mx, my, 4 * (1 - q / 0.3) + 1, WHITE);
      }
      const k = (t - POP) / 0.5;
      if (k >= 0 && k < 1) band(p, 0, 0, 4 + 30 * ease.outCubic(k), 0.2, Math.max(1, 3 * (1 - k)), 1.15 - k, [C[3], C[5], C[6], WHITE], (g) => Math.sin(g) >= 0, k < 0.25);
      if (t > POP && t < POP + 0.3) sparkle(p, mx, my - 1, 3, C[6], C[5], 0.3 * (1 - (t - POP) / 0.3));
      ps.draw(p);
      lights.draw(p);
    }
  };
}

// vendor/pixelfx/src/fx/arcane/blink-in.js
var blink_in_exports = {};
__export(blink_in_exports, {
  act: () => act5,
  actorAlpha: () => actorAlpha2,
  create: () => create10,
  meta: () => meta13
});
var LINE = 0.26;
var GROW = 0.1;
var OPEN = 0.12;
var ARRIVE = LINE + GROW + OPEN;
var meta13 = {
  name: "Blink in",
  desc: "Glittering bits spiral in to a point of light that opens into a line, then into a white silhouette that cools into the caster.",
  tags: ["arcane", "blink", "teleport", "appear", "movement", "magic", "one-shot"],
  size: [136, 96],
  origin: [68, 80],
  duration: 1.4,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  options: { palette: PAL.arcane, seed: 12 }
};
var LANDED = { crouch: 7, lean: 3, fx: 9, fy: -12, bx: 12, by: -12, ffx: 8, fbx: -6 };
var act5 = {
  onBody: true,
  poses: [
    [0, LANDED],
    [0.48, LANDED],
    [0.56, { ...LANDED, crouch: 6 }, "snap"],
    [0.95, READY],
    [1.4, READY]
  ],
  hits: [{ t: 0.48, stop: 0.03, shake: 0.1, amp: 1 }],
  dust: [{ t: 0.48, x: 0, n: 7 }]
};
var actorAlpha2 = (t) => t < ARRIVE ? 0 : 1;
function create10(o) {
  const C = fit(o.palette, 8), R = new Rng(o.seed), A2 = o.actor, sh = shades(A2);
  const ps = new Particles({ rng: R, ground: () => 0, sparks: [WHITE, C[6], C[5], C[4]] }), lights = new Lights();
  const mx = A2.x + A2.w / 2, my = A2.y + A2.h * 0.55, COLS = [WHITE, C[6], C[6], C[5], C[4]];
  const inside = (x, y) => x >= 0 && y >= 0 && x < A2.w && y < A2.h && A2.mask.data[y * A2.w + x];
  const bits = Array.from({ length: 230 }, () => {
    const a = R.range(0, TAU), d = R.range(16, 46), ty = A2.y + R.range(3, A2.h - 2);
    let oy = Math.sin(a) * d * 0.8 - 6;
    if (ty + oy > -2) oy = -Math.abs(oy) - 2;
    return { tx: mx + R.range(-1, 1), ty, ox: Math.cos(a) * d, oy, t0: R.range(0, 0.1), t1: LINE + R.range(-0.02, GROW), spin: R.range(0.8, 1.8) * R.sign(), c: R.pick(COLS) };
  });
  let t = 0, arrived = false;
  const at3 = (b, tt) => {
    const k = clamp((tt - b.t0) / (b.t1 - b.t0)), e = ease.outCubic(k), r = 1 - e, sp = b.spin * r * 1.2;
    const ox = b.ox * Math.cos(sp) - b.oy * Math.sin(sp), oy = b.ox * Math.sin(sp) + b.oy * Math.cos(sp);
    return [b.tx + ox * r, Math.min(-1, b.ty + oy * r), k];
  };
  return {
    update(dt) {
      t += dt;
      if (t < LINE && R.chance(0.6)) {
        const a = R.range(0, TAU), D9 = R.range(22, 44), T = R.range(0.12, 0.18), v = D9 * 3 / (Math.exp(3 * T) - 1);
        const x = mx + Math.cos(a) * D9, y = Math.min(-2, my + Math.sin(a) * D9), l = Math.hypot(x - mx, y - my) || 1;
        ps.spawn(P.STREAK, x, y, (mx - x) / l * v, (my - y) / l * v, T, R.chance(0.5) ? C[6] : C[5]);
      }
      if (!arrived && t >= ARRIVE) {
        arrived = true;
        lights.add(mx, my - 6, 56, C[5], 0.9, 0.35);
        lights.add(mx, my, 24, WHITE, 0.8, 0.1);
        for (let i = 0; i < 30; i++) {
          const a = R.range(0, TAU), sp = R.range(35, 110);
          ps.spawn(R.chance(0.6) ? P.STAR : P.MOTE, mx, my, Math.cos(a) * sp, Math.sin(a) * sp * 0.7 - 30, R.range(0.4, 0.85), R.pick(COLS), R.range(0.6, 1.6));
        }
        for (let i = 0; i < 12; i++) {
          const s = R.sign();
          ps.spawn(P.SPARK, mx + s * R.range(2, 8), -1, s * R.range(60, 180), -R.range(20, 110), R.range(0.2, 0.45));
        }
      }
      ps.update(dt);
      lights.update(dt);
    },
    drawBack(p) {
      const k = (t - ARRIVE + 0.03) / 0.5;
      if (k >= 0 && k < 1) band(p, 0, 0, 4 + 30 * ease.outCubic(k), 0.2, Math.max(1, 3 * (1 - k)), 1.15 - k, [C[3], C[5], C[6], WHITE], (g) => Math.sin(g) < 0, k < 0.25);
      p.glow(0, -1, 26, C[5], 0.3 * (t < ARRIVE ? t / ARRIVE : 1 - clamp((t - ARRIVE) / 0.5)));
    },
    draw(p) {
      for (const b of bits) {
        if (t < b.t0 || t > b.t1 + 0.02) continue;
        const [x, y, k2] = at3(b, t);
        p.dot(x, y, k2 > 0.75 ? WHITE : b.c, Math.min(1, 0.35 + k2 * 2));
        if (k2 > 0.55) {
          const [px, py] = at3(b, t - 0.015);
          p.dot((x + px) / 2, (y + py) / 2, C[5], 0.8);
        }
        if (k2 > 0.8) p.glow(x, y, 3, C[6], 0.3);
      }
      if (t >= LINE - 0.04 && t < LINE) {
        const q = (t - LINE + 0.04) / 0.04;
        sparkle(p, mx, my, 2 + 3 * q, C[6], C[5], 0.6);
      } else if (t >= LINE && t < LINE + GROW) {
        const q = ease.outCubic((t - LINE) / GROW), hh = (A2.h / 2 + 3) * q;
        for (let y = -hh - 2; y <= hh + 2; y++) p.dot(mx, my + y, Math.abs(y) < hh ? WHITE : C[6], Math.abs(y) < hh ? 1 : 0.7);
        for (let y = -hh * 0.7; y <= hh * 0.7; y++) p.dot(mx - 1, my + y, C[5], 0.6), p.dot(mx + 1, my + y, C[5], 0.6);
        p.glow(mx, my, 30, C[5], 0.9);
        p.glow(mx, my, 8, WHITE, 0.5);
      } else if (t >= LINE + GROW && t < ARRIVE) {
        const q = ease.outCubic((t - LINE - GROW) / OPEN);
        squeezed(p, A2, sh, q, WHITE, C[6]);
        p.glow(mx, my, 36, C[5], 0.8);
      } else if (t >= ARRIVE && t < ARRIVE + 0.42) {
        const k2 = 1 - (t - ARRIVE) / 0.42, f = Math.floor(t * 30);
        if (k2 > 0.86) squeezed(p, A2, sh, 1, WHITE, C[6]);
        for (let y = 0; y < A2.h; y++)
          for (let x = 0; x < A2.w; x++)
            if (inside(x, y)) p.light(A2.x + x, A2.y + y, C[6], k2 * k2 * (sh[y * A2.w + x] === 1 ? 0.3 : 0.8));
            else if ((inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1)) && rand(x, y, f) < 0.85 * k2) p.px(A2.x + x, A2.y + y, k2 > 0.5 && rand(x, y, 7) < 0.5 ? WHITE : C[6]);
        p.glow(mx, my, 34, C[5], 0.6 * k2);
      }
      if (t >= ARRIVE && t < ARRIVE + 0.2) {
        const q = (t - ARRIVE) / 0.2;
        flare(p, mx, my - 4, 18 * Math.pow(1 - q, 1.5) + 2, 1 - q, C);
      }
      const k = (t - ARRIVE + 0.03) / 0.5;
      if (k >= 0 && k < 1) band(p, 0, 0, 4 + 30 * ease.outCubic(k), 0.2, Math.max(1, 3 * (1 - k)), 1.15 - k, [C[3], C[5], C[6], WHITE], (g) => Math.sin(g) >= 0, k < 0.25);
      ps.draw(p);
      lights.draw(p);
    }
  };
}

// vendor/pixelfx/src/fx/lightning/lightning-strike.js
var lightning_strike_exports = {};
__export(lightning_strike_exports, {
  create: () => create11,
  meta: () => meta14
});

// vendor/pixelfx/src/fx/lightning/_lib.js
var VOLT = ["#120a33", "#2a1b78", "#4630c0", "#5a62f0", "#58a6ff", "#9ed8ff", "#e4f6ff", "#ffffff"];
var PLASMA = ["#ffffff", "#c8f8ff", "#7ff3ff", "#1ab8e6"];
var SOOT7 = hex("#110c16");
var SOOT24 = hex("#1c1522");
function zigzag(R, x0, y0, x1, y1, jag = 0.32, forks = 0.35, w = 1, depth = 0) {
  const out = { paths: [] }, L5 = Math.hypot(x1 - x0, y1 - y0);
  let pts = [[x0, y0], [x1, y1]], off = L5 * jag;
  while (pts.length < 2 + L5 / 3) {
    const nxt = [pts[0]];
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1], l = Math.hypot(bx - ax, by - ay) || 1, o = R.range(-off, off);
      nxt.push([(ax + bx) / 2 + -(by - ay) / l * o, (ay + by) / 2 + (bx - ax) / l * o], [bx, by]);
    }
    pts = nxt;
    off *= 0.52;
  }
  out.paths.push({ pts, w });
  if (depth < 2) {
    for (let i = 2; i < pts.length - 3; i++)
      if (R.chance(forks / (1 + depth) / Math.max(4, pts.length / 6))) {
        const [ax, ay] = pts[i], [bx, by] = pts[Math.min(pts.length - 1, i + 3)];
        const a = Math.atan2(by - ay, bx - ax) + R.sign() * R.range(0.35, 0.9), l = (L5 - i / pts.length * L5) * R.range(0.25, 0.55);
        out.paths.push(...zigzag(R, ax, ay, ax + Math.cos(a) * l, ay + Math.sin(a) * l, jag * 1.1, forks, w * 0.55, depth + 1).paths);
      }
  }
  return out;
}
function bend(b, fn) {
  return { paths: b.paths.map((q) => ({ w: q.w, pts: q.pts.map(([x, y]) => fn(x, y)) })) };
}
var N2 = 1024;
var HALF = 512;
var GRID = new Uint8Array(N2 * N2);
var HIT2 = [];
function mark(x, y, lvl) {
  const X = Math.floor(x) + HALF, Y2 = Math.floor(y) + HALF;
  if (X < 0 || Y2 < 0 || X >= N2 || Y2 >= N2) return;
  const i = Y2 * N2 + X, v = GRID[i];
  if (!v) HIT2.push(i);
  if (lvl > v) GRID[i] = lvl;
}
function stamp(x, y, r, lvl) {
  if (r <= 0.5) return mark(Math.round(x), Math.round(y), lvl);
  const r2 = r * r;
  for (let py = Math.floor(y - r); py <= Math.ceil(y + r); py++) {
    const dy = py + 0.5 - y;
    for (let px = Math.floor(x - r); px <= Math.ceil(x + r); px++) {
      const dx = px + 0.5 - x;
      if (dx * dx + dy * dy <= r2) mark(px, py, lvl);
    }
  }
}
function flush(p, cols, alphas) {
  for (const i of HIT2) {
    const v = GRID[i];
    GRID[i] = 0;
    const x = i % N2 - HALF, y = (i / N2 | 0) - HALF, a = alphas ? alphas[v - 1] : 1;
    if (a >= 1) p.px(x, y, cols[v - 1]);
    else if (a > 0) p.dot(x, y, cols[v - 1], a);
  }
  HIT2.length = 0;
}
var walk2 = (pts, fn) => {
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1], l = Math.max(1, Math.hypot(bx - ax, by - ay));
    for (let d = 0; d <= l; d += 0.5) fn(ax + (bx - ax) * d / l, ay + (by - ay) * d / l, i);
  }
};
function stroke(p, b, k, C, s = 1, o = {}) {
  if (k <= 0.02) return;
  const lk = o.light ?? 0.5;
  for (const q of b.paths) {
    const trunk = q.w >= 1;
    if (!trunk && k < 0.5) continue;
    const rh = (trunk ? k > 0.6 ? 2.1 : 1.6 : 1.1) * s, rb = (trunk ? k > 0.6 ? 1.3 : 0.8 : 0.5) * s;
    const pts = o.upTo !== void 0 && trunk ? q.pts.slice(0, Math.max(2, Math.ceil(q.pts.length * o.upTo))) : q.pts;
    walk2(pts, (x, y) => {
      stamp(x, y, rh, 1);
      stamp(x, y, rb, trunk ? 3 : 2);
      if (trunk && k > 0.3) o.core ? stamp(x, y, o.core, 4) : mark(x, y, 4);
    });
    for (let i = 0; i < pts.length - 1; i += 3) if (o.minY === void 0 || pts[i][1] > o.minY) p.glow(pts[i][0], pts[i][1], (trunk ? 14 : 7) * s, C[4], lk * k * q.w);
  }
  const a = o.a ?? 1;
  flush(p, o.hero ? [C[3], C[6], C[7], C[7]] : [C[2], C[4], C[5], C[7]], [a, a, a, a]);
}
function crackle(p, b, k, C, glowK = 0.5, a = 1) {
  if (k <= 0.02) return;
  for (const q of b.paths) {
    const thick = q.w >= 1;
    walk2(q.pts, (x, y) => {
      if (k > 0.45 && thick) for (const [dx, dy] of CROSS2) mark(x + dx * 1.5, y + dy * 1.5, 1);
      if (k > 0.25 && (thick || q.w > 0.4)) mark(x + 1, y, 2), mark(x, y + 1, 2);
      mark(x, y, thick && k > 0.3 ? 4 : 3);
    });
    for (let i = 0; i < q.pts.length - 1; i += 3) p.glow(q.pts[i][0], q.pts[i][1], (thick ? 9 : 5) * (0.5 + k * 0.5), C[4], glowK * k * q.w);
  }
  flush(p, [C[3], C[5], C[5], C[7]], [Math.min(1, (k - 0.45) * 1.6) * a, a, a, a]);
}
var CROSS2 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
function trace(p, pts, c, a = 1, from = 0, to = pts.length - 1) {
  for (let i = Math.max(0, from); i < Math.min(to, pts.length - 1); i++) p.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], c, a);
}
function scorch2(p, cx, cy, rx, T02, fade = 1, ry = Math.max(2.5, rx * 0.12)) {
  if (fade <= 0) return;
  for (let y = Math.floor(cy); y <= cy + ry; y++)
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, d = Math.sqrt(dx * dx + dy * dy);
      if (d > 1) continue;
      const n = rand(x, y, 41), T = T02 * (1.25 - d) - n * 0.35;
      if (T > 0.06) {
        const c = FIRE_RAMP[Math.min(FIRE_RAMP.length - 1, Math.floor((1 - Math.min(1, T)) * (FIRE_RAMP.length - 1)))];
        p.dot(x, y, c, fade);
        if ((x & 3) === 0) p.glow(x + 0.5, y, 6, c, 0.18 * T * fade);
      } else p.dot(x, y, d < 0.5 ? SOOT7 : SOOT24, (d < 0.95 - n * 0.3 ? 1 : 1 - d) * fade);
    }
}
var heat = (T) => T > 0.06 ? FIRE_RAMP[Math.min(FIRE_RAMP.length - 1, Math.floor((1 - Math.min(1, T)) * (FIRE_RAMP.length - 1)))] : 0;

// vendor/pixelfx/src/fx/lightning/lightning-strike.js
var meta14 = {
  name: "Lightning strike",
  desc: "A targeted strike: a sigil charges on the floor, the scene darkens, a thick bolt slams into it, arcs race out along the cracks it splits, the channel crumbles to a scorch.",
  tags: ["lightning", "electric", "strike", "spell", "target", "impact", "ground", "one-shot"],
  size: [240, 264],
  origin: [120, 228],
  duration: 3,
  loop: false,
  fps: 30,
  bg: "ground",
  options: { palette: VOLT, sparks: PLASMA, seed: 5 }
};
var W = 120;
var TOP = -224;
var RX = 28;
var SY2 = 0.22;
var REACH = 52;
var LEAD0 = 0.48;
var STEPS = 9;
var MEET = -30;
var STROKES = [{ t: 0.76, k: 1 }, { t: 1.04, k: 0.8 }, { t: 1.26, k: 0.55 }];
var FLICK = [1, 0.72, 0.3, 0.95, 0.5, 0.8, 0.22];
var level = (a) => a < 0 ? 0 : FLICK[Math.floor(a * 30 + 1e-4)] ?? 0;
var NIGHT = hex("#04030a");
var DUST2 = hex("#6e6382");
var ASH = hex("#5b5566");
var STONE = ["#655b7a", "#4a4263", "#342d45"].map(hex);
var S1 = STROKES[0].t;
function cracks(R) {
  const out = [];
  const grow = (x, y, a, len2, w, d, depth) => {
    const pts = [[x, y, d]];
    for (let s = 0; s < len2; s += 1.5) {
      a += R.range(-0.32, 0.32);
      x += Math.cos(a) * 1.5;
      y = clamp(y + Math.sin(a) * 0.45, 0, 5);
      d += 1.5;
      pts.push([x, y, d]);
      if (depth < 2 && s > 3 && R.chance(0.09)) grow(x, y, a + R.sign() * R.range(0.5, 1.2), (len2 - s) * R.range(0.3, 0.6), w * 0.6, d, depth + 1);
    }
    out.push({ pts, w });
  };
  for (let i = 0; i < 6; i++) grow(R.range(-1, 1), R.range(0, 1), i % 2 ? R.range(-0.5, 0.7) : Math.PI + R.range(-0.7, 0.5), REACH * R.range(0.55, 1), 1, 0, 0);
  return out;
}
function sigil(p, t, C, k, near2) {
  const reveal = clamp(t / 0.22), spin = t * 0.8, burnt = t > S1 ? t - S1 : -1;
  if (burnt > 0.45) return;
  const a0 = burnt < 0 ? 1 : burnt < 0.07 ? 1 : 1 - (burnt - 0.07) / 0.38, hot = burnt >= 0 && burnt < 0.07;
  const on = (a) => Math.sin(a) >= 0 === near2;
  const from = (a) => Math.abs(((a - Math.PI / 2) % TAU + TAU + Math.PI) % TAU - Math.PI) / Math.PI;
  for (let i = 0; i < 22; i++) {
    const a = i / 22 * TAU + spin;
    if (!on(a) || from(a) > reveal) continue;
    for (const da of [0, 0.06, 0.12]) {
      const x = Math.cos(a + da) * RX, y = Math.sin(a + da) * RX * SY2;
      p.dot(x, y, hot ? WHITE : near2 ? k > 0.7 ? C[6] : C[5] : k > 0.7 ? C[4] : C[3], a0);
      if (near2) p.dot(x, y + 1, hot ? C[6] : C[2], a0);
    }
    if (i % 3 === 0) p.glow(Math.cos(a) * RX, Math.sin(a) * RX * SY2, 5, C[4], 0.3 * k * a0);
  }
  for (let j = 0; j < 4; j++) {
    const a = spin * -0.5 + j * TAU / 4 + Math.PI / 4;
    if (!on(a) || reveal < 1) continue;
    p.line(Math.cos(a) * (RX - 5), Math.sin(a) * (RX - 5) * SY2, Math.cos(a) * (RX + 5), Math.sin(a) * (RX + 5) * SY2, hot ? WHITE : near2 ? C[6] : C[4], a0);
  }
  if (t > 0.3)
    for (let a = 0; a < TAU; a += 0.09) {
      if (!on(a)) continue;
      p.dot(Math.cos(a) * 14, Math.sin(a) * 14 * SY2, hot ? WHITE : near2 ? C[4] : C[2], a0 * clamp((t - 0.3) / 0.12));
    }
  if (near2 && burnt < 0) {
    const pulse3 = 0.6 + 0.4 * Math.sin(t * (10 + 30 * k));
    p.px(0, 0, k > 0.5 ? WHITE : C[6]);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, -1]]) p.px(dx, dy, C[5]);
    p.glow(0, -1, 10 + 10 * k, C[5], 0.3 + 0.4 * k * pulse3);
  }
}
function keep(b) {
  const paths = [];
  for (const q of b.paths) {
    const pts = [];
    for (const pt of q.pts) {
      if (Math.abs(pt[0]) > W - 5 || pt[1] > -3 || pt[1] < TOP + 6) break;
      pts.push(pt);
    }
    if (q.w >= 1 || pts.length > 3) paths.push({ w: q.w, pts: q.w >= 1 ? q.pts : pts });
  }
  return { paths };
}
function create11(o) {
  const C = fit(o.palette, 8), R = new Rng(o.seed), floor = () => 0;
  const ps = new Particles({ rng: R, ground: floor, sparks: o.sparks }), hot = new Particles({ rng: R, ground: floor }), lights = new Lights();
  const X0 = R.range(8, 18) * (R.chance(0.5) ? 1 : -1);
  const main = keep(zigzag(R, X0, TOP, 0, -1, 0.17, 0.5)), trunk = main.paths[0].pts;
  const drift2 = (dx) => (x, y) => [x + dx * Math.sin(Math.PI * y / TOP), y];
  const bolts = [main, bend({ paths: [{ pts: trunk, w: 1 }] }, drift2(1.5)), bend({ paths: [{ pts: trunk, w: 1 }] }, drift2(3))];
  const chan = (i) => bolts[i].paths[0].pts, last = STROKES[STROKES.length - 1], end = chan(STROKES.length - 1);
  const tree = cracks(R);
  const gone = end.map(([, y], i) => last.t + 0.25 + 0.75 * (0.55 * rand(o.seed, i, 5) + 0.45 * (1 - y / TOP)));
  let t = 0, struck = -1;
  const now = () => {
    for (let i = STROKES.length - 1; i >= 0; i--) if (t >= STROKES[i].t) return { i, s: STROKES[i], a: t - STROKES[i].t, k: level(t - STROKES[i].t) * STROKES[i].k };
    return null;
  };
  const charge = () => clamp(t / S1) ** 1.5;
  const heatAt = () => struck < 0 ? 0 : Math.max(...STROKES.slice(0, struck + 1).map((s) => s.k * Math.pow(clamp(1 - (t - s.t) / 1.6), 1.4)));
  return {
    update(dt) {
      t += dt;
      for (const [i, s] of STROKES.entries()) {
        if (struck >= i || t < s.t) continue;
        struck = i;
        const k = s.k;
        lights.add(0, -50, 120, C[4], 0.55 * k, 0.4);
        lights.add(0, -3, 24, WHITE, 0.5 * k, 0.1);
        for (let j = 0; j < Math.round(44 * k); j++) {
          const a = -Math.PI / 2 + R.range(-1.3, 1.3), sp = R.range(110, 320) * (0.65 + 0.35 * k);
          ps.spawn(P.SPARK, R.range(-1.5, 1.5), -2, Math.cos(a) * sp, Math.sin(a) * sp, R.range(0.2, 0.55));
        }
        for (let j = 0; j < Math.round(12 * k); j++) {
          const a = -Math.PI / 2 + R.range(-1.2, 1.2), sp = R.range(70, 220);
          hot.spawn(P.SPARK, R.range(-2, 2), -1, Math.cos(a) * sp, Math.sin(a) * sp, R.range(0.5, 1));
        }
        for (let j = 0; j < Math.round(5 * k); j++) hot.spawn(P.EMBER, R.range(-4, 4), -2, R.range(-25, 25), -R.range(30, 80), R.range(0.8, 1.5));
        for (let j = 0; j < Math.round(18 * k); j++) {
          const a = -Math.PI / 2 + R.range(-1.1, 1.1), sp = R.range(50, 190);
          ps.spawn(P.GRIT, R.range(-3, 3), -1, Math.cos(a) * sp, Math.sin(a) * sp, R.range(1, 1.5), R.pick(STONE), R.chance(0.35) ? 2 : 1);
        }
        for (let j = 0; j < 8; j++) ps.spawn(P.DUST, R.range(-3, 3), -1, R.sign() * R.range(30, 110), -R.range(4, 24), R.range(0.4, 0.8), DUST2, R.range(1.5, 3));
        for (let j = 0; j < Math.round(4 * k); j++) ps.spawn(P.SMOKE, R.range(-8, 8), -4, R.range(-10, 10), -R.range(10, 25), R.range(1.1, 1.6), mix(ASH, C[2], 0.3), R.range(3, 6), R.range(0.05, 0.25));
      }
      if (struck >= 0 && t < 1.7 && R.chance(6 * dt)) ps.spawn(P.SMOKE, R.range(-8, 8), -2, R.range(-4, 4), -R.range(9, 17), R.range(1, 1.3), 0, R.range(2, 3.5));
      for (let i = 0; i < gone.length - 1; i++)
        if (gone[i] <= t && gone[i] > t - dt && rand(o.seed, i, 6) < 0.5) {
          const [x, y] = end[i];
          ps.spawn(P.MOTE, x, y, R.range(-8, 8), R.range(6, 22), R.range(0.4, 0.8), R.chance(0.5) ? C[5] : C[4], R.range(0.5, 0.9));
        }
      ps.update(dt);
      hot.update(dt);
      lights.update(dt);
    },
    drawBack(p) {
      const dark = 0.5 * smooth(0.46, 0.66, t) * (1 - smooth(S1 - 0.01, S1 + 0.02, t));
      if (dark > 0.01)
        for (let y = -228; y < 36; y++)
          for (let x = -W; x < W; x++) {
            const d = Math.hypot(x / W, (y + 96) / 132), a = dark * (1 - smooth(0.55, 1, d));
            if (a > 0.01) p.blend(x + 0.5, y + 0.5, NIGHT, a);
          }
      sigil(p, t, C, charge(), false);
      if (struck >= 0) {
        const s = now(), front = REACH * ease.outCubic(clamp((t - S1) / 0.35)), T02 = heatAt(), fade = 1 - smooth(2.3, 2.95, t);
        const elec = s.a < 0.14 ? s.s.k * (1 - s.a / 0.14) : 0;
        for (const br of tree)
          for (const [x, y, d] of br.pts) {
            if (d > front) break;
            const q = d / REACH, n = rand(Math.round(x * 2), Math.round(y * 2), 9), fresh = d > front - 6 && front < REACH;
            const T = T02 * (1.15 - q) * (br.w < 1 ? 0.8 : 1) - n * 0.25, c = fresh || elec > 0.3 && n < 0.85 ? q < 0.5 ? WHITE : C[6] : heat(T) || SOOT24;
            p.dot(x, y + 1, SOOT7, fade);
            p.dot(x, y, c, fade);
            if (br.w >= 1 && d < 9) p.dot(x, y + 2, SOOT7, fade);
            if ((fresh || elec > 0.3) && (Math.round(d) & 3) === 0) p.glow(x, y, 7, C[5], 0.4);
            else if (T > 0.2 && (Math.round(d) & 3) === 0) p.glow(x, y, 5, c, 0.2 * T);
          }
        scorch2(p, 0, 0, 12, T02, fade);
        if (T02 > 0) p.glow(0, -2, 34, heat(0.55), 0.3 * T02);
      }
      ps.draw(p, "back");
      hot.draw(p, "back");
    },
    draw(p) {
      const s = now(), f = Math.floor(t * 30 + 1e-4), k = charge();
      sigil(p, t, C, k, true);
      if (t > 0.15 && t < S1) {
        const r = rng(o.seed, 61, f);
        for (let i = 0; i < Math.round(1 + 4 * k); i++) {
          const a = r.range(0, TAU), x = Math.cos(a) * RX, y = Math.sin(a) * RX * SY2;
          crackle(p, zigzag(r, x, y, x + r.range(-2.5, 2.5), y - r.range(4, 9) * (0.6 + k), 0.45, 0.3), 0.45 + 0.4 * k, C, 0.3);
        }
        p.glow(0, -2, 36, C[4], 0.12 + 0.3 * k);
      }
      if (t >= LEAD0 && t < S1) {
        const u = clamp((t - LEAD0) / (S1 - LEAD0)), st = Math.min(STEPS, Math.floor(u * STEPS) + 1), fresh = 1 - u * STEPS % 1;
        const reach = TOP + (MEET - TOP) * Math.pow(st / STEPS, 1.2), prev = TOP + (MEET - TOP) * Math.pow((st - 1) / STEPS, 1.2);
        for (const q of main.paths) {
          const tk = q.w >= 1;
          for (let i = 0; i < q.pts.length - 1; i++) {
            const [ax, ay] = q.pts[i], [bx, by] = q.pts[i + 1];
            if (by > reach) {
              if (ay <= reach && i > 0) p.px(ax, ay, WHITE), p.glow(ax, ay, 7, C[5], 0.5 * fresh + 0.15);
              break;
            }
            const young = by > prev;
            p.line(ax, ay, bx, by, young ? fresh > 0.4 ? tk ? C[6] : C[5] : C[4] : tk ? C[3] : C[2]);
            if (i % 4 === 0 && ay > TOP + 14) p.glow(ax, ay, young ? 8 : 5, C[4], young ? 0.3 * fresh + 0.1 : 0.12);
          }
        }
        if (t > 0.62) {
          const h = -MEET * ease.outQuad((t - 0.62) / (S1 - 0.62)), r = rng(o.seed, 77, f);
          const b = zigzag(r, 0, -1, r.range(-2, 2), -Math.max(3, h), 0.3, 0.3), tip = b.paths[0].pts.at(-1);
          crackle(p, b, 0.85, C, 0.45);
          p.px(tip[0], tip[1], WHITE);
          p.glow(tip[0], tip[1], 9, C[5], 0.5);
        }
      }
      const next = STROKES.find((q) => q.t > t);
      if (next && next !== STROKES[0] && t > next.t - 0.06) {
        const tr = chan(STROKES.indexOf(next)), u = (t - (next.t - 0.06)) / 0.06, i1 = Math.floor(u * tr.length);
        trace(p, tr, C[3], 1);
        trace(p, tr, C[6], 1, i1 - 18, i1);
        for (let i = Math.max(0, i1 - 18); i < Math.min(tr.length, i1); i += 4) if (tr[i][1] > TOP + 14) p.glow(tr[i][0], tr[i][1], 9, C[4], 0.35);
      } else if (s && s.k > 0) {
        const hero = s.i === 0 && s.a < 1 / 30;
        stroke(p, bolts[s.i], s.k, C, s.i === 0 ? 1.5 : 1.2, { hero, core: s.k > 0.6 ? hero ? 1.2 : 0.8 : 0, minY: TOP + 14 });
        const r = 4.5 * s.k;
        p.circle(0, -1, r + 1.5, C[2]);
        p.circle(0, -1, r + 0.5, C[5]);
        p.circle(0, -1, r * 0.65, WHITE);
        if (s.a < 0.07) sparkle(p, 0, -2, Math.round(12 * s.k * (1 - s.a / 0.07)), C[6], C[4], 0.25);
        p.glow(0, -16, 96, C[3], 0.42 * s.k);
        p.glow(0, -3, 22, C[5], 0.3 * s.k);
        if (hero) p.glow(X0 * 0.5, -110, 170, C[3], 0.3);
      } else if (s) {
        const crumble = s.i === STROKES.length - 1, cool = clamp((s.a - 0.23) / 0.45), tr = chan(s.i);
        for (let i = 0; i < tr.length - 1; i++) {
          if (crumble && t >= gone[i]) continue;
          const h = crumble ? 1 - clamp((t - last.t - 0.23) / (gone[i] - last.t - 0.23)) : 1 - cool;
          p.line(tr[i][0], tr[i][1], tr[i + 1][0], tr[i + 1][1], h > 0.7 ? C[5] : h > 0.4 ? C[4] : h > 0.15 ? C[3] : C[2]);
          if (i % 6 === 0 && h > 0.3 && tr[i][1] > TOP + 14) p.glow(tr[i][0], tr[i][1], 6, C[4], 0.15 * h);
        }
      }
      if (s && s.a < 0.4) {
        const r = rng(o.seed, 91, f), run = s.i === 0 ? REACH * ease.outCubic(clamp(s.a / 0.35)) : REACH * clamp(s.a / 0.22);
        for (const br of tree) {
          if (br.w < 1 || r.next() < 0.3) continue;
          const i1 = br.pts.findIndex(([, , d]) => d > run), j1 = i1 < 0 ? br.pts.length : i1, j0 = Math.max(0, j1 - r.int(7, 13));
          const pts = br.pts.slice(j0, j1).map(([x, y]) => [x + r.range(-0.6, 0.6), y - 1.5 - r.range(0, 2.5)]);
          if (pts.length > 1) crackle(p, { paths: [{ pts, w: 1 }] }, 0.9 * (1 - s.a / 0.4) + 0.1, C, 0.35);
        }
      }
      ps.draw(p, "front");
      hot.draw(p, "front");
      lights.draw(p);
    }
  };
}

// vendor/pixelfx/src/fx/lightning/zap-hit.js
var zap_hit_exports = {};
__export(zap_hit_exports, {
  create: () => create12,
  meta: () => meta15
});
var meta15 = {
  name: "Zap hit",
  desc: "A contact zap: an arc snaps in from the left, the hit point overloads into a knot of tiny crackling zigzags, a fern of burn marks glows outward, sparks jink away, ozone puffs.",
  tags: ["lightning", "electric", "hit", "impact", "combat", "directional", "one-shot"],
  size: [144, 112],
  origin: [76, 56],
  duration: 0.9,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { palette: VOLT, seed: 3 }
};
var SNAP = 0.05;
var ASH2 = hex("#6a6680");
function fern(R) {
  const out = [];
  const grow = (x, y, a, len2, w, d, depth) => {
    const pts = [[x, y, d]];
    let side = R.sign();
    for (let s = 0; s < len2; s += 1.4) {
      a += R.range(-0.3, 0.3);
      x += Math.cos(a) * 1.4;
      y += Math.sin(a) * 1.4;
      d += 1.4;
      pts.push([x, y, d]);
      if (depth < 2 && s > 2 && R.chance(0.24)) {
        side = -side;
        grow(x, y, a + side * R.range(0.55, 1.05), (len2 - s) * R.range(0.3, 0.55), w * 0.6, d, depth + 1);
      }
    }
    out.push({ pts, w });
  };
  for (let i = 0; i < 6; i++) grow(0, 0, i / 6 * TAU + R.range(-0.35, 0.35), R.range(18, 32), 1, 0, 0);
  return out;
}
function create12(o) {
  const C = fit(o.palette, 8), R = new Rng(o.seed), ps = new Particles({ rng: R }), lights = new Lights();
  const tree = fern(R), Y0 = R.range(-14, 6);
  const kinked = Array.from({ length: 16 }, () => {
    const a = R.range(-1.2, 1.2) + (R.chance(0.7) ? 0 : Math.PI), sp = R.range(130, 250);
    return { x: 0, y: 0, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, life: R.range(0.2, 0.36), age: -SNAP, next: R.range(0.02, 0.05), trail: [] };
  });
  let t = 0, hit = false;
  return {
    update(dt) {
      t += dt;
      if (!hit && t >= SNAP) {
        hit = true;
        lights.add(0, 0, 60, C[4], 0.7, 0.3);
        lights.add(0, 0, 14, WHITE, 0.5, 0.07);
        for (let i = 0; i < 3; i++) ps.spawn(P.SMOKE, R.range(-3, 5), R.range(-4, 2), R.range(-5, 8), -R.range(8, 16), R.range(0.55, 0.75), mix(ASH2, C[4], 0.3), R.range(2.5, 3.8), R.range(0.08, 0.16));
      }
      for (const s of kinked) {
        if ((s.age += dt) < 0 || s.age >= s.life) continue;
        if ((s.next -= dt) <= 0) {
          s.next = R.range(0.025, 0.055);
          const sp = Math.hypot(s.vx, s.vy), a = Math.atan2(s.vy, s.vx) + R.sign() * R.range(0.6, 1.3);
          s.vx = Math.cos(a) * sp;
          s.vy = Math.sin(a) * sp;
          s.trail.push([s.x, s.y]);
          if (s.trail.length > 4) s.trail.shift();
        }
        s.vx -= s.vx * 3 * dt;
        s.vy -= s.vy * 3 * dt - 140 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
      }
      ps.update(dt);
      lights.update(dt);
    },
    drawBack(p) {
      if (t < SNAP) return;
      const cool = smooth(0.45, 0.85, t), fade = 1 - smooth(0.78, 0.88, t);
      for (const br of tree)
        for (let i = 1; i < br.pts.length; i++) {
          const [x0, y0] = br.pts[i - 1], [x, y, d] = br.pts[i], age = t - SNAP - d / 260;
          if (age < 0) break;
          const k = Math.exp(-age / 0.22) - cool * 0.3, c = k > 0.75 ? WHITE : k > 0.45 ? C[6] : k > 0.25 ? C[5] : k > 0.1 ? C[4] : k > -0.05 ? C[2] : C[1];
          p.line(x0, y0, x, y, c, fade);
          if (br.w >= 1 && d < 9) p.line(x0 + 1, y0, x + 1, y, k > 0.45 ? C[5] : C[2], fade);
          if ((i & 3) === 0 && k > 0) p.glow(x, y, 5, C[5], 0.35 * k * fade);
        }
      ps.draw(p, "back");
    },
    draw(p) {
      const f = Math.floor(t * 30 + 1e-4);
      if (t < 0.32) {
        const r = rng(o.seed, 2, f), b = zigzag(r, -66, Y0, 0, 0, 0.22, 0.35), u = clamp(t / SNAP);
        const k = t < SNAP ? 1 : t < 0.2 ? f % 2 ? 0.7 : 1 : 0.55 * (1 - (t - 0.2) / 0.12);
        stroke(p, u < 1 ? { paths: [b.paths[0]] } : b, k, C, t < SNAP + 0.034 ? 0.95 : 0.7, { upTo: u, hero: t >= SNAP && t < SNAP + 0.034 });
        if (u < 1) {
          const tp = b.paths[0].pts, [hx, hy] = tp[Math.floor(u * (tp.length - 1))];
          p.circle(hx, hy, 2, WHITE);
          p.glow(hx, hy, 14, C[5], 0.6);
        }
      }
      if (t >= SNAP && t < 0.45) {
        const a = (t - SNAP) / 0.4, r = rng(o.seed, 5, f), R04 = 8 * (1 - a * 0.6), m = Math.round(11 * (1 - a * 0.5));
        for (let i = 0; i < m; i++) {
          const ang = r.range(0, TAU), d0 = r.range(0.5, R04 * 0.5), ang2 = ang + r.range(-1.2, 1.2), d1 = r.range(R04 * 0.55, R04);
          crackle(p, zigzag(r, Math.cos(ang) * d0, Math.sin(ang) * d0, Math.cos(ang2) * d1, Math.sin(ang2) * d1, 0.5, 0), 0.75 * (1 - a) + 0.25, C, 0.25);
        }
        p.circle(0, 0, 3 * (1 - a) + 1, C[5]);
        p.circle(0, 0, 2 * (1 - a) + 0.5, WHITE);
        p.glow(0, 0, 20, C[4], 0.55 * (1 - a));
        if (t < SNAP + 0.07) p.glow(0, 0, 9, WHITE, 0.4);
      }
      for (const s of kinked) {
        if (s.age < 0 || s.age >= s.life) continue;
        const k = 1 - s.age / s.life, path2 = [...s.trail, [s.x, s.y]];
        for (let i = 0; i < path2.length - 1; i++) p.line(path2[i][0], path2[i][1], path2[i + 1][0], path2[i + 1][1], i === path2.length - 2 ? k > 0.5 ? WHITE : C[6] : k > 0.5 ? C[5] : C[4], 0.6 + 0.4 * (i / path2.length));
        p.px(s.x, s.y, k > 0.4 ? WHITE : C[5]);
        p.glow(s.x, s.y, 4, C[5], 0.4 * k);
      }
      if (t >= SNAP) p.glow(0, 0, 40 * Math.max(0, 1 - t / 0.85), C[3], 0.45 * Math.exp(-(t - SNAP) * 5) * (f % 2 ? 0.7 : 1));
      ps.draw(p, "front");
      lights.draw(p);
    }
  };
}

// vendor/pixelfx/src/fx/nature/vine-whip.js
var vine_whip_exports = {};
__export(vine_whip_exports, {
  create: () => create13,
  meta: () => meta16
});

// vendor/pixelfx/src/fx/nature/_lib.js
function stoneShape(R, n = R.int(5, 7)) {
  const pts = [], a0 = R.range(0, TAU), squash = R.range(0.7, 1);
  for (let i = 0; i < n; i++) {
    const a = a0 + (i + R.range(-0.28, 0.28)) * TAU / n, r = R.range(0.72, 1.12);
    pts.push([Math.cos(a) * r, Math.sin(a) * r * squash]);
  }
  return pts;
}
var LX2 = -0.6;
var LY2 = -0.8;
var inPoly = (V, x, y) => {
  let inside = false;
  for (let i = 0, j = V.length - 1; i < V.length; j = i++) {
    const [xi, yi] = V[i], [xj, yj] = V[j];
    if (yi > y !== yj > y && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
};
var MASK = new Uint8Array(64 * 64);
var FACE = new Int8Array(64 * 64);
var ROWS = 400;
var RL = new Float32Array(ROWS);
var RR = new Float32Array(ROWS);
var RU = new Float32Array(ROWS);
function drawRock(p, x, y, s, a, pts, S, alpha = 1, white = false) {
  const n = S.length, top = n - 2, ca = Math.cos(a), sa = Math.sin(a);
  if (s < 1.4) {
    p.dot(x, y, S[top - 1], alpha);
    p.dot(x + 1, y, S[top - 3], alpha);
    return;
  }
  const V = pts.map(([u, v]) => [(u * ca - v * sa) * s, (u * sa + v * ca) * s]);
  const ang = V.map(([vx, vy]) => Math.atan2(vy, vx));
  const lit = V.map(([ax, ay], i) => {
    const [bx, by] = V[(i + 1) % V.length], ex = bx - ax, ey = by - ay, l = Math.hypot(ex, ey) || 1;
    let nx = ey / l, ny = -ex / l;
    if (nx * (ax + bx) + ny * (ay + by) < 0) nx = -nx, ny = -ny;
    return nx * LX2 + ny * LY2;
  });
  const X0 = Math.floor(x) - Math.ceil(s * 1.25) - 1, Y0 = Math.floor(y) - Math.ceil(s * 1.25) - 1, N7 = Math.min(62, 2 * Math.ceil(s * 1.25) + 3);
  for (let j = 0; j < N7; j++)
    for (let i = 0; i < N7; i++) {
      const dx = X0 + i + 0.5 - x, dy = Y0 + j + 0.5 - y, k = j * 64 + i;
      MASK[k] = inPoly(V, dx, dy) ? 1 : 0;
      if (!MASK[k]) continue;
      const g = Math.atan2(dy, dx);
      let f = 0;
      for (let q = 0; q < ang.length; q++) {
        const a0 = ang[q], a1 = ang[(q + 1) % ang.length];
        let d = (g - a0) % TAU, span = (a1 - a0) % TAU;
        if (d < 0) d += TAU;
        if (span < 0) span += TAU;
        if (d <= span) {
          f = q;
          break;
        }
      }
      FACE[k] = f;
    }
  const at3 = (i, j) => i >= 0 && j >= 0 && i < N7 && j < N7 && MASK[j * 64 + i] === 1;
  for (let j = -1; j <= N7; j++)
    for (let i = -1; i <= N7; i++) {
      const X = X0 + i, Y2 = Y0 + j;
      if (!at3(i, j)) {
        if (at3(i - 1, j) || at3(i + 1, j) || at3(i, j - 1) || at3(i, j + 1)) p.dot(X, Y2, S[0], alpha);
        continue;
      }
      if (white) {
        p.dot(X, Y2, WHITE, alpha);
        continue;
      }
      const L5 = lit[FACE[j * 64 + i]], edge = !at3(i - 1, j) || !at3(i + 1, j) || !at3(i, j - 1) || !at3(i, j + 1);
      let c = L5 > 0.55 ? S[top] : L5 > 0.15 ? S[top - 1] : L5 > -0.3 ? S[top - 2] : S[top - 3];
      if (edge) c = L5 > 0.3 ? S[top + 1] : L5 < -0.2 ? S[Math.max(1, top - 4)] : c;
      p.dot(X, Y2, c, alpha);
    }
}
function drawSpike(p, x, base, h, w, lean, sp, S, opts = {}) {
  if (h < 1.5) return;
  const a = opts.a ?? 1, white = opts.white, glint2 = opts.glint ?? -1, clip = opts.clip ?? 1, floorY = opts.floor ?? Infinity;
  const hw = (u, side) => {
    let v = w / 2 * Math.pow(Math.max(0, 1 - u), 0.85) + 0.3;
    for (const n of sp.notches) if (n.side === side && u > n.u && u < n.u + 0.07) v -= n.d * (1 - u * 0.5);
    return Math.max(0, v);
  };
  const half = opts.half ?? 0, Y0 = Math.floor(base - h) - 2, NR = Math.min(ROWS, Math.ceil(base) - Y0 + 2);
  for (let k = 0; k < NR; k++) {
    const u = (base - (Y0 + k + 0.5)) / h;
    RU[k] = u;
    if (u < 0 || u > 1 || Y0 + k + 0.5 > floorY) RL[k] = Infinity, RR[k] = -Infinity;
    else RL[k] = x + lean * u - hw(u, -1), RR[k] = x + lean * u + hw(u, 1);
  }
  const inside = (px, py) => {
    const k = py - Y0, fx = px + 0.5;
    if (k < 0 || k >= NR || fx < RL[k] || fx > RR[k]) return false;
    if (clip < 1 && RU[k] > clip + (rand(px, 77) - 0.5) * 0.07) return false;
    if (!half) return true;
    const q = (fx - RL[k]) / Math.max(0.5, RR[k] - RL[k]) * 2 - 1;
    return half < 0 ? q < -0.18 : q >= -0.18;
  };
  const X0 = Math.floor(x - w / 2 - Math.abs(lean) - 2), X1 = Math.ceil(x + w / 2 + Math.abs(lean) + 2);
  for (let py = Math.floor(base - h) - 1; py < Math.ceil(base); py++)
    for (let px = X0; px <= X1; px++) {
      if (!inside(px, py)) {
        if (py + 0.5 <= floorY && (inside(px - 1, py) || inside(px + 1, py) || inside(px, py + 1) || inside(px, py - 1) && py < base - 1)) p.dot(px, py, S[0], a);
        continue;
      }
      if (white) {
        p.dot(px, py, WHITE, a);
        continue;
      }
      const k0 = py - Y0, u = RU[k0], c = x + lean * u, l = RL[k0], r = RR[k0], fx = px + 0.5;
      let band2 = 0, st = false;
      for (const s of sp.strata) {
        const d = u * h - s * h - sp.slope * (fx - c);
        if (d > 0) band2++;
        if (Math.abs(d) < 0.5) st = true;
      }
      const jog = (rand(band2, sp.seed) - 0.5) * 0.3, q = (fx - l) / Math.max(0.5, r - l) * 2 - 1, qr = -0.18 + jog;
      let i;
      if (u > 0.93) i = q < qr + 0.3 ? 7 : 5;
      else if (Math.abs(q - qr) < Math.max(0.09, 0.55 / Math.max(1, r - l))) i = 7;
      else if (q < qr) i = fx - l < 1 ? 7 : q < -0.5 + jog ? 6 : 5;
      else i = r - fx < 1 ? 3 : q < 0.38 + jog ? 4 : 2;
      if (st && i < 7) i -= 1;
      const fleck = rand(px * 7 + 3, py * 13 + 5);
      if (fleck < 0.035) i = q < qr ? 7 : i - 1;
      else if (fleck > 0.965) i -= 1;
      if (glint2 >= 0 && q < qr + 0.1) {
        const g = Math.abs(u - glint2);
        if (g < 0.035) i = 8;
        else if (g < 0.07) i = Math.max(i, 7);
      }
      p.dot(px, py, i >= 8 ? WHITE : S[clamp(i, 0, S.length - 1)], a);
    }
  if (opts.cracks && opts.crack > 0)
    for (const path2 of opts.cracks) {
      const m = Math.max(1, Math.floor(path2.length * opts.crack));
      for (let k = 1; k < m; k++) {
        const [u0, v0] = path2[k - 1], [u1, v1] = path2[k];
        const P2 = ([u, v]) => [x + lean * u + v * hw(u, v < 0 ? -1 : 1), base - u * h];
        const [ax, ay] = P2([u0, v0]), [bx, by] = P2([u1, v1]);
        if (u1 > clip) break;
        if (!inside(Math.floor(ax), Math.floor(ay)) || !inside(Math.floor(bx), Math.floor(by))) continue;
        const hot = opts.heat ?? 0, Gl = opts.glowRamp;
        if (hot > 0.05 && Gl) {
          p.line(ax + 1, ay, bx + 1, by, S[0], a);
          p.line(ax, ay, bx, by, hot > 0.7 ? Gl[4] : hot > 0.4 ? Gl[3] : hot > 0.2 ? Gl[2] : Gl[1], a);
          if (k % 2 === 0) p.glow(bx, by, 7, Gl[2], 0.35 * hot);
        } else {
          p.line(ax, ay, bx, by, S[0], a);
          p.dot(bx + 1, by - 1, S[6], a * 0.7);
        }
      }
    }
}
function spikeLook(R) {
  const notches = [], strata = [];
  for (let i = 0, n = R.int(3, 5); i < n; i++) notches.push({ u: R.range(0.1, 0.8), side: R.sign(), d: R.range(0.8, 1.8) });
  for (let i = 0, n = R.int(2, 4); i < n; i++) strata.push(R.range(0.12, 0.8));
  return { notches, strata, slope: R.range(-0.25, 0.25), seed: R.int(1, 9999) };
}
function spikeCrack(R, u0, v0, dir) {
  const pts = [[u0, v0]];
  let u = u0, v = v0;
  for (let i = 0; i < 9; i++) {
    u += R.range(0.03, 0.08);
    v += dir * R.range(0.05, 0.28) + R.range(-0.12, 0.12);
    if (u > 0.95 || Math.abs(v) > 1) break;
    pts.push([u, v]);
  }
  return pts;
}
function floorCrack(R, side, len2) {
  const pts = [[0, 0]];
  for (let x = 0; Math.abs(x) < len2; ) {
    x += side * R.range(2, 5);
    pts.push([x, R.int(0, 2)]);
  }
  return pts;
}
function drawLeaf(p, x, y, len2, wid, ang, fl, pal, alpha = 1) {
  const ca = Math.cos(ang), sa = Math.sin(ang), sq = Math.cos(fl), w = Math.max(0.55, Math.abs(sq) * wid), under = sq < 0;
  const R = Math.ceil(len2 / 2 + 2), X = Math.round(x), Y2 = Math.round(y);
  const inside = (i, j) => {
    const u = (i + 0.5) * ca + (j + 0.5) * sa + len2 / 2, v = -(i + 0.5) * sa + (j + 0.5) * ca;
    if (u < 0 || u > len2) return 0;
    const half = w * Math.pow(Math.sin(Math.PI * u / len2), 0.75);
    return Math.abs(v) <= half ? v < 0 ? 1 : 2 : 0;
  };
  for (let j = -R; j <= R; j++)
    for (let i = -R; i <= R; i++) {
      const s = inside(i, j);
      if (!s) {
        if (inside(i - 1, j) || inside(i + 1, j) || inside(i, j - 1) || inside(i, j + 1)) p.dot(X + i, Y2 + j, pal[0], alpha);
        continue;
      }
      const u = (i + 0.5) * ca + (j + 0.5) * sa + len2 / 2, v = -(i + 0.5) * sa + (j + 0.5) * ca;
      const rib = Math.abs(v) < 0.5 && u > len2 * 0.12 && u < len2 * 0.88 && w > 1.2;
      p.dot(X + i, Y2 + j, rib ? pal[1] : s === 1 !== under ? pal[3] : pal[2], alpha);
    }
  p.dot(X - ca * (len2 / 2 + 1), Y2 - sa * (len2 / 2 + 1), pal[1], alpha);
}
var Drops = class {
  constructor(ground = () => 0) {
    this.list = [];
    this.ground = ground;
  }
  add(x, y, vx, vy, s = 1, delay = 0) {
    this.list.push({ x, y, vx, vy, s, delay });
  }
  update(dt, onLand) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const d = this.list[i];
      if (d.delay > 0) {
        d.delay -= dt;
        continue;
      }
      const drag = 0.6 / d.s, py = d.y;
      d.vy += GRAVITY * dt;
      d.vx -= d.vx * drag * dt;
      d.vy -= d.vy * drag * 0.5 * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      const g = this.ground(d.x);
      if (d.vy > 0 && py <= g && d.y >= g) {
        onLand?.(d, g);
        this.list.splice(i, 1);
      }
    }
  }
  /** C: the liquid's ramp, dark to bright (5+ steps). */
  draw(p, C) {
    const n = C.length;
    for (const d of this.list) {
      if (d.delay > 0) continue;
      const sp = Math.hypot(d.vx, d.vy) || 1, ux = d.vx / sp, uy = d.vy / sp, len2 = Math.min(5, 0.5 + sp * 0.012);
      p.line(d.x - ux * len2, d.y - uy * len2, d.x - ux, d.y - uy, C[n - 4]);
      p.px(d.x, d.y, C[n - 1]);
      if (d.s > 1) p.px(d.x - ux, d.y - uy, C[n - 2]), p.px(d.x + 1, d.y, C[n - 3]);
      p.glow(d.x, d.y, 3 + d.s * 1.5, C[n - 2], 0.3);
    }
  }
};

// vendor/pixelfx/src/fx/nature/vine-whip.js
var meta16 = {
  name: "Vine whip",
  desc: "A thorny vine bursts from the floor, rears back coiled, then lashes out right in a whip crack that sprays sap and tears off leaves, before sliding back into the ground.",
  tags: ["nature", "vine", "plant", "whip", "melee", "directional", "one-shot"],
  size: [216, 128],
  origin: [60, 114],
  duration: 1.4,
  loop: false,
  fps: 30,
  bg: "ground",
  options: {
    palette: ["#0c1a10", "#173a1a", "#24582a", "#357a34", "#52a03e", "#86c84e", "#c4ec7a", "#f4ffd0"],
    thorn: ["#2a1410", "#5e2a1a", "#a04c2e", "#e89a6a"],
    soil: ["#120c0c", "#251917", "#3b2a24", "#553d31", "#715440", "#8f6e52", "#b8966e", "#e6d0a8"],
    seed: 3
  }
};
var N3 = 24;
var LS = 3.3;
var LASH = 0.36;
var LAG = 52e-4;
var TAU_S = 0.055;
var OMEGA = TAU / 0.21;
var CRACK = LASH + LAG * N3 + (Math.PI - Math.atan(OMEGA * TAU_S)) / OMEGA;
var spring = (u) => u <= 0 ? 0 : 1 - Math.exp(-u / TAU_S) * (Math.cos(OMEGA * u) + Math.sin(OMEGA * u) / (OMEGA * TAU_S));
function pose(t) {
  const grow = ease.outCubic(clamp(t / 0.14)) * (1 - ease.inCubic(clamp((t - 1) / 0.3))), rear = smooth(0.1, LASH, t), relax = smooth(0.82, 1, t);
  const pts = [[0, (1 - grow) * (N3 * LS + 6)]];
  for (let i = 0; i < N3; i++) {
    const s = i / N3, stand = -Math.PI / 2 + 0.25 * Math.sin(s * 3 + t * 7) * s;
    const back = -Math.PI / 2 - 0.3 - 1.65 * Math.pow(s, 1.3), out = -1 + 0.9 * Math.pow(s, 0.6);
    let a = lerp(stand, back, rear);
    a = lerp(a, out, spring(t - LASH - LAG * i));
    a = lerp(a, stand, relax);
    const [x, y] = pts[i];
    pts.push([x + Math.cos(a) * LS, y + Math.sin(a) * LS]);
  }
  return pts;
}
function haze(p, pts, c, a) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y] of pts) x0 = Math.min(x0, x), x1 = Math.max(x1, x), y0 = Math.min(y0, y), y1 = Math.max(y1, y);
  for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
    for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i], [xj, yj] = pts[j];
        if (yi > y + 0.5 !== yj > y + 0.5 && x + 0.5 < (xj - xi) * (y + 0.5 - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (inside) p.blend(x, y, c, a);
    }
}
var width = (s) => 1.2 + 4.8 * Math.pow(1 - s, 0.7);
function vine(p, pts, C) {
  for (let i = 0; i < N3; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1], dx = bx - ax, dy = by - ay, L5 = Math.hypot(dx, dy) || 1, nx = -dy / L5, ny = dx / L5;
    const w0 = width(i / N3) / 2, w1 = width((i + 1) / N3) / 2, up = nx * -0.6 + ny * -0.8 > 0 ? 1 : -1;
    const X0 = Math.floor(Math.min(ax, bx) - 4), X1 = Math.ceil(Math.max(ax, bx) + 4), Y0 = Math.floor(Math.min(ay, by) - 4), Y1 = Math.ceil(Math.max(ay, by) + 4);
    for (let y = Y0; y <= Y1; y++)
      for (let x = X0; x <= X1; x++) {
        if (y > 0) continue;
        const px = x + 0.5 - ax, py = y + 0.5 - ay, u = (px * dx + py * dy) / (L5 * L5);
        if (u < -0.15 || u > 1.15) continue;
        const d = px * nx + py * ny, w = lerp(w0, w1, clamp(u)) + 0.35;
        if (Math.abs(d) > w) continue;
        const side = Math.sign(d) * up, q = Math.abs(d) / w, arc = (i + u) * LS;
        let c = q > 0.8 ? side > 0 ? C[5] : C[1] : side > 0 ? q > 0.35 ? C[4] : C[3] : q > 0.4 ? C[2] : C[3];
        if (w > 1.6 && Math.abs((arc + d * 0.8) % 5 - 2.5) < 0.45 && q < 0.8) c = C[2];
        p.px(x, y, c);
      }
  }
}
function thorns(p, pts, T, C, t, R) {
  for (let i = 2; i < N3 - 1; i += 2) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1], dx = bx - ax, dy = by - ay, L5 = Math.hypot(dx, dy) || 1, side = i / 2 % 2 ? 1 : -1;
    const nx = -dy / L5 * side, ny = dx / L5 * side, w = width(i / N3) / 2, len2 = 1.8 + 2.4 * (1 - i / N3), tx0 = dx / L5, ty0 = dy / L5;
    const x0 = ax + nx * (w - 0.5), y0 = ay + ny * (w - 0.5), tx = x0 + nx * len2 - tx0 * len2 * 0.7, ty = y0 + ny * len2 - ty0 * len2 * 0.7;
    if (y0 > 0) continue;
    p.tri(x0 - tx0 * 1.6, y0 - ty0 * 1.6, x0 + tx0 * 1.4, y0 + ty0 * 1.4, tx, ty, T[1]);
    p.line(x0 + tx0 * 0.8, y0 + ty0 * 0.8, tx, ty, T[2]);
    p.px(tx, ty, T[3]);
  }
  for (const k of [7, 13, 18]) {
    const [ax, ay] = pts[k], [bx, by] = pts[k + 1], a = Math.atan2(by - ay, bx - ax), side = k % 2 ? 1 : -1;
    if (ay > -2) continue;
    const la = a + side * 1.1 + Math.sin(t * 9 + k) * 0.2, lx = ax + Math.cos(la) * 4, ly = ay + Math.sin(la) * 4;
    drawLeaf(p, lx, ly, 7, 2.2, la, 0.3 + Math.sin(t * 5 + k) * 0.4, [C[1], C[3], C[5], C[6]]);
  }
}
function create13(o) {
  const C = fit(o.palette, 8), T = fit(o.thorn, 4), S = fit(o.soil, 8), R = new Rng(o.seed), floor = () => 0;
  const ps = new Particles({ rng: R, ground: floor, sparks: [C[7], C[6], C[5], C[4]] });
  const drops = new Drops(floor), lights = new Lights(), chips = [], torn = [], spots = [];
  let t = 0, burst2 = false, cracked = false, sunk = false;
  const dirt = (n, sp) => {
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + R.range(-1.2, 1.2), v = R.range(60, 200) * sp;
      chips.push({ x: R.range(-3, 3), y: -1, vx: Math.cos(a) * v, vy: Math.sin(a) * v, a: R.range(0, TAU), va: R.range(-15, 15), s: R.range(1.4, 2.6), pts: stoneShape(R), life: Math.min(R.range(0.6, 0.9), meta16.duration - 0.05 - t) });
    }
    for (let i = 0; i < n * 3; i++) {
      const a = -Math.PI / 2 + R.range(-1, 1), v = R.range(50, 200) * sp;
      ps.spawn(P.GRIT, R.range(-3, 3), -1, Math.cos(a) * v, Math.sin(a) * v, Math.min(R.range(0.5, 0.9), meta16.duration - 0.05 - t), R.pick([S[5], S[4], S[3]]), R.chance(0.3) ? 2 : 1);
    }
    for (let i = 0; i < n; i++) ps.spawn(P.DUST, R.range(-4, 4), -R.range(0, 3), R.sign() * R.range(15, 60), -R.range(4, 20), Math.min(R.range(0.4, 0.8), meta16.duration - 0.05 - t), S[5], R.range(2, 4));
  };
  return {
    update(dt) {
      t += dt;
      if (!burst2) burst2 = true, dirt(6, 1);
      if (!cracked && t >= CRACK) {
        cracked = true;
        const a = pose(t), b = pose(t - 0.01), [x, y] = a[N3], vx = (x - b[N3][0]) / 0.01, vy = (y - b[N3][1]) / 0.01, sp = Math.hypot(vx, vy) || 1;
        lights.add(x, y, 22, WHITE, 0.5, 0.08);
        lights.add(x, y, 50, C[5], 0.35, 0.4);
        for (let i = 0; i < 18; i++) {
          const ang = Math.atan2(vy, vx) + R.range(-0.7, 0.7), v = R.range(80, 260);
          drops.add(x, y, Math.cos(ang) * v, Math.sin(ang) * v - R.range(0, 60), R.chance(0.3) ? 2 : 1);
        }
        for (let i = 0; i < 4; i++) torn.push({ x, y, vx: vx / sp * R.range(40, 120) + R.range(-30, 30), vy: R.range(-90, -20), a: R.range(0, TAU), va: R.range(-12, 12), fl: R.range(0, TAU), vf: R.range(8, 16), life: R.range(0.65, 0.8), max: 0 });
        for (const l of torn) l.max = l.life;
        for (let i = 0; i < 8; i++) ps.spawn(P.STAR, x + R.range(-6, 6), y + R.range(-6, 6), R.range(-20, 20), R.range(-20, 20), R.range(0.15, 0.35), C[7], R.range(0.6, 1.6));
      }
      if (!sunk && t >= 1.08) sunk = true, dirt(3, 0.5);
      drops.update(dt, (d) => spots.push({ x: d.x, t0: t, w: d.s * 0.7 + R.range(0.2, 1) }));
      for (let i = chips.length - 1; i >= 0; i--) {
        const c = chips[i];
        if ((c.life -= dt) <= 0) chips.splice(i, 1);
        c.vy += 950 * dt;
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.a += c.va * dt;
        if (c.y > 0) c.y = 0, c.vy *= -0.3, c.vx *= 0.6;
      }
      for (let i = torn.length - 1; i >= 0; i--) {
        const l = torn[i];
        if ((l.life -= dt) <= 0) torn.splice(i, 1);
        l.vy += 160 * dt;
        l.vx -= l.vx * 2.5 * dt;
        l.vy -= l.vy * 2 * dt;
        l.x += l.vx * dt + Math.sin(l.fl) * 20 * dt;
        l.y += l.vy * dt;
        l.a += l.va * dt;
        l.fl += l.vf * dt;
      }
      ps.update(dt);
      lights.update(dt);
    },
    drawBack(p) {
      const k = 1 - smooth(1.15, 1.35, t);
      for (let x = -5; x <= 5; x++) p.dot(x, 0, Math.abs(x) < 3 ? S[0] : S[1], k * (1 - Math.abs(x) / 7));
      for (const s of spots) {
        const a = (1 - smooth(0.25, 0.6, t - s.t0)) * (1 - smooth(1.2, 1.35, t));
        for (let x = Math.floor(s.x - s.w); x <= Math.ceil(s.x + s.w); x++) p.dot(x, 0, t - s.t0 < 0.1 ? C[6] : C[4], a);
      }
      ps.draw(p, "back");
    },
    draw(p) {
      const pts = pose(t);
      if (t > LASH + 0.04 && t < CRACK + 0.1) {
        const age = clamp((t - CRACK + 0.02) / 0.12), hist = [];
        for (let k = 0; k < 12; k++) hist.push(pose(t - k * 45e-4));
        for (let k = 0; k < 6; k++) haze(p, [hist[k][N3], hist[k + 1][N3], hist[k + 1][N3 - 12], hist[k][N3 - 12]], k < 2 ? C[6] : C[5], 0.4 * (1 - k / 6) * (1 - age));
        for (let i = N3 - 12; i <= N3; i += 2) {
          const q = (N3 - i) / 12, col = q < 0.1 ? WHITE : q < 0.3 ? C[7] : q < 0.55 ? C[6] : q < 0.8 ? C[5] : C[4], len2 = Math.round(11 * (1 - q * 0.6));
          for (let k = 0; k < len2; k++) p.line(hist[k][i][0], hist[k][i][1], hist[k + 1][i][0], hist[k + 1][i][1], k < 2 && q < 0.1 ? WHITE : col, (1 - age) * (k < len2 * 0.5 ? 1 : 2 * (1 - k / len2)));
        }
        p.glowLine(hist[0][N3][0], hist[0][N3][1], hist[6][N3][0], hist[6][N3][1], 14, C[5], 0.35 * (1 - age));
      }
      vine(p, pts, C);
      thorns(p, pts, T, C, t, null);
      const lk = smooth(LASH, CRACK, t) * (1 - smooth(CRACK, CRACK + 0.35, t));
      if (lk > 0) for (let i = 6; i <= N3; i += 6) p.glow(pts[i][0], pts[i][1], 12, C[5], 0.18 * lk);
      const e = t - CRACK;
      if (e >= 0 && e < 0.12) {
        const [x, y] = pts[N3], k = 1 - e / 0.12;
        for (let j = 0; j < 7; j++) {
          const a = j / 7 * TAU + 0.3, r0 = 4 + 10 * (1 - k), r1 = r0 + 5 * k;
          p.line(x + Math.cos(a) * r0, y + Math.sin(a) * r0, x + Math.cos(a) * r1, y + Math.sin(a) * r1, k > 0.5 ? WHITE : C[6]);
        }
        p.ring(x, y, 3 + 8 * (1 - k), 1, C[7], k);
        sparkle(p, x, y, 7 * k, C[7], C[5], 0.4);
      }
      for (const c of chips) drawRock(p, c.x, c.y, c.s, c.a, c.pts, S, Math.min(1, c.life / 0.25));
      for (const l of torn) drawLeaf(p, l.x, l.y, 6, 2, l.a, l.fl, [C[1], C[3], C[5], C[6]], Math.min(1, l.life / 0.3));
      drops.draw(p, C);
      ps.draw(p, "front");
      lights.draw(p);
    }
  };
}

// vendor/pixelfx/src/fx/nature/root-snare.js
var root_snare_exports = {};
__export(root_snare_exports, {
  act: () => act6,
  create: () => create14,
  meta: () => meta17
});
var meta17 = {
  name: "Root snare",
  desc: "The floor cracks and roots burst up round the character, spiralling round its legs; they cinch tight with a snap, hold, then crack and crumble into bark and dust.",
  tags: ["nature", "roots", "plant", "snare", "root", "status", "actor", "one-shot"],
  size: [128, 96],
  origin: [64, 78],
  duration: 2.7,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  options: {
    palette: ["#140c08", "#2a1a10", "#46301e", "#64462a", "#86623a", "#a8824e", "#ccaa70", "#ecd6a0"],
    glow: ["#123818", "#2f7a2a", "#6cb83a", "#c8f070"],
    seed: 7
  }
};
var GRAB = { turn: 0.9, crouch: 3, fx: -12, fy: -34, bx: 12, by: -28, ffx: -2, fbx: 3 };
var act6 = {
  poses: [
    [-0.24, { ...READY, ffx: -2, fbx: 3 }],
    [0.3, { turn: 0.9, lean: -1, crouch: 2, fx: -10, fy: -24, bx: 11, by: -24, ffx: -2, fbx: 3 }],
    [0.62, GRAB, "snap"],
    [0.86, { ...GRAB, lean: -3, fy: -37, by: -27 }],
    [1.1, { ...GRAB, lean: 3, fy: -27, by: -37 }],
    [1.34, { ...GRAB, lean: -3, fy: -37, by: -27 }],
    [1.58, { ...GRAB, lean: 3, fy: -27, by: -37 }],
    [1.75, { ...GRAB, crouch: 6 }],
    [1.8, { turn: 1.1, crouch: -1, y: -3, fx: -14, fy: -36, bx: 15, by: -36, ffx: -3, ffy: -6, fbx: 4, fby: -6 }, "snap"],
    [2.05, { ...READY, y: 0, crouch: 5 }],
    [2.7, { ...READY, ffx: -2, fbx: 3 }]
  ],
  hits: [{ t: 0.62, stop: 0.05, shake: 0.1, amp: 1 }, { t: 1.75, stop: 0.04, shake: 0.14, amp: 2 }]
};
var SY3 = 0.34;
var CINCH = 0.62;
var BREAK = 1.75;
var NP = 48;
function path(r, cinch) {
  const pts = [];
  for (let i = 0; i <= NP; i++) {
    const s = i / NP, th = r.th0 + r.dir * TAU * r.turns * s, rad = lerp(r.r0, r.leg - cinch * 1.6, ease.outCubic(Math.min(1, s * 3.5)));
    pts.push({ x: Math.cos(th) * rad, y: -r.h * Math.pow(s, 1.05) + Math.sin(th) * rad * SY3, z: Math.sin(th), s });
  }
  return pts;
}
function root(p, pts, g, C, back, a) {
  const n = Math.floor(NP * g);
  for (let i = 0; i < n; i++) {
    const A2 = pts[i], Bp = pts[i + 1], front = (A2.z + Bp.z) / 2 >= 0;
    if (front === back) continue;
    const dx = Bp.x - A2.x, dy = Bp.y - A2.y, L5 = Math.hypot(dx, dy) || 1, nx = -dy / L5, ny = dx / L5, up = nx * -0.6 + ny * -0.8 > 0 ? 1 : -1;
    const w = (1.4 + 3.6 * Math.pow(1 - A2.s, 0.8)) / 2 + 0.35, dim = back ? 1 : 0;
    for (let y = Math.floor(Math.min(A2.y, Bp.y) - w - 1); y <= Math.ceil(Math.max(A2.y, Bp.y) + w + 1); y++)
      for (let x = Math.floor(Math.min(A2.x, Bp.x) - w - 1); x <= Math.ceil(Math.max(A2.x, Bp.x) + w + 1); x++) {
        if (y > 0) continue;
        const px = x + 0.5 - A2.x, py = y + 0.5 - A2.y, u = (px * dx + py * dy) / (L5 * L5);
        if (u < -0.2 || u > 1.2) continue;
        const d = px * nx + py * ny;
        if (Math.abs(d) > w) continue;
        const side = Math.sign(d) * up, q = Math.abs(d) / w;
        let i2 = q > 0.72 ? side > 0 ? 7 : 1 : side > 0 ? q > 0.3 ? 6 : 5 : q > 0.35 ? 2 : 3;
        if (q < 0.25 && rand(Math.round(A2.s * 40), 3) < 0.4) i2 = 4;
        p.dot(x, y, C[Math.max(1, i2 - dim)], a);
      }
    if (i % 7 === 3 && w > 1.2) p.dot(A2.x - nx * up * (w + 1), A2.y - ny * up * (w + 1), C[2 - dim], a);
  }
}
function create14(o) {
  const C = fit(o.palette, 8), G3 = fit(o.glow, 4), R = new Rng(o.seed), floor = () => 0;
  const ps = new Particles({ rng: R, ground: floor, sparks: [G3[3], G3[2], G3[1], G3[0]] });
  const lights = new Lights(), chips = [];
  const roots = Array.from({ length: 5 }, (_, i) => ({
    th0: i / 5 * TAU + R.range(-0.3, 0.3),
    dir: i % 2 ? 1 : -1,
    turns: R.range(1.1, 1.6),
    r0: R.range(14, 19),
    leg: R.range(8, 10),
    h: R.range(13, 21),
    at: 0.16 + i * 0.07 + R.range(0, 0.04),
    buds: [R.range(0.35, 0.55), R.range(0.6, 0.85)]
  }));
  const cracks3 = [floorCrack(R, -1, R.range(18, 26)), floorCrack(R, 1, R.range(18, 26))];
  let t = 0, cinched = false, broken = false;
  const grow = (r) => ease.outCubic(clamp((t - r.at) / 0.32));
  const squeeze = () => smooth(CINCH - 0.03, CINCH + 0.05, t) * (1 - 0.4 * smooth(CINCH + 0.05, CINCH + 0.25, t));
  return {
    update(dt) {
      t += dt;
      const f = Math.min(1, dt * 120);
      if (t < 0.4 && R.chance(0.3 * f)) {
        const sd = R.sign();
        ps.spawn(P.GRIT, sd * R.range(4, 22), -1, R.range(-20, 20), -R.range(30, 90), R.range(0.5, 0.9), R.pick([C[5], C[4]]), 1);
      }
      for (const r of roots)
        if (!r.burst && t >= r.at) {
          r.burst = true;
          const x = Math.cos(r.th0) * r.r0;
          for (let i = 0; i < 4; i++) chips.push({ x, y: -1, vx: R.range(-60, 60), vy: -R.range(60, 160), a: R.range(0, TAU), va: R.range(-15, 15), s: R.range(1.2, 2), pts: stoneShape(R), life: R.range(0.6, 0.9) });
          for (let i = 0; i < 3; i++) ps.spawn(P.DUST, x, -1, R.range(-25, 25), -R.range(4, 18), R.range(0.4, 0.8), C[5], R.range(2, 3.5));
          lights.add(x, -4, 20, G3[2], 0.35, 0.3);
        }
      if (!cinched && t >= CINCH) {
        cinched = true;
        lights.add(0, -10, 40, G3[3], 0.5, 0.3);
        lights.add(0, -10, 16, WHITE, 0.4, 0.06);
        for (let i = 0; i < 8; i++) ps.spawn(P.DUST, R.range(-12, 12), -R.range(0, 4), R.sign() * R.range(20, 60), -R.range(4, 14), R.range(0.5, 0.9), C[5], R.range(2, 3.5));
        for (let i = 0; i < 6; i++) ps.spawn(P.STAR, R.range(-9, 9), -R.range(4, 20), 0, -4, R.range(0.25, 0.5), G3[3], R.range(0.8, 1.8), R.range(0, 0.1));
      }
      if (t > CINCH && t < BREAK && R.chance(0.06 * f)) ps.spawn(P.MOTE, R.range(-9, 9), -R.range(3, 18), R.range(-6, 6), -R.range(14, 30), R.range(0.5, 0.9), G3[3], 0.6);
      if (!broken && t >= BREAK) {
        broken = true;
        lights.add(0, -10, 36, G3[2], 0.4, 0.25);
        for (const r of roots) {
          const pts = path(r, 1);
          for (let i = 2; i < NP; i += 4) {
            const q = pts[i], w = 1.4 + 3.6 * Math.pow(1 - q.s, 0.8);
            chips.push({ x: q.x, y: Math.min(q.y, -1), vx: (Math.sign(q.x) || 1) * R.range(25, 85) + q.x * 3, vy: -R.range(50, 150), a: R.range(0, TAU), va: R.range(-10, 10), s: clamp(w * 0.75, 1.5, 3), pts: stoneShape(R), life: Math.min(R.range(0.7, 0.95), meta17.duration - 0.05 - t) });
            if (i % 10 === 2) ps.spawn(P.GRIT, q.x, Math.min(q.y, -1), R.range(-40, 40), -R.range(20, 80), Math.min(R.range(0.6, 0.9), meta17.duration - 0.05 - t), R.pick([C[4], C[3], C[2]]), R.chance(0.3) ? 2 : 1);
          }
        }
        for (let i = 0; i < 10; i++) ps.spawn(P.SMOKE, R.range(-12, 12), -R.range(2, 16), R.range(-25, 25), -R.range(5, 20), Math.min(R.range(0.6, 0.9), meta17.duration - 0.05 - t), C[5], R.range(3, 5), 0, 0);
      }
      for (let i = chips.length - 1; i >= 0; i--) {
        const c = chips[i];
        if ((c.life -= dt) <= 0) chips.splice(i, 1);
        c.vy += 950 * dt;
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.a += c.va * dt;
        if (c.y > 0 && c.vy > 0) c.vy > 110 ? (c.y = 0, c.vy *= -0.3, c.vx *= 0.5) : (c.y = 0, c.vy = c.vx = c.va = 0);
      }
      ps.update(dt);
      lights.update(dt);
    },
    drawBack(p) {
      const open = ease.outCubic(clamp(t / 0.25)), hot = smooth(0, 0.3, t) * (1 - smooth(0.5, 1.4, t)), fade = 1 - smooth(meta17.duration - 0.6, meta17.duration - 0.15, t);
      for (const c of cracks3) {
        const m = Math.max(2, Math.ceil(c.length * open));
        for (let k = 1; k < m; k++) {
          const [x0, y0] = c[k - 1], [x1, y1] = c[k];
          p.line(x0, y0 + 1, x1, y1 + 1, C[0], fade);
          p.line(x0, y0, x1, y1, hot > 0.5 ? G3[3] : hot > 0.2 ? G3[2] : C[1], fade);
          if (k % 2 === 0) p.glow(x1, y1, 6, G3[2], 0.3 * hot);
        }
      }
      const hold = smooth(0.3, CINCH, t) * (1 - smooth(BREAK, BREAK + 0.3, t)) * (0.8 + 0.2 * Math.sin(t * 8));
      if (hold > 0) p.glow(0, -12, 30, G3[2], 0.3 * hold), p.glow(0, -1, 22, G3[3], 0.16 * hold);
      if (t < BREAK) {
        for (const r of roots) if (t > r.at) root(p, path(r, squeeze()), grow(r), C, true, 1);
      }
      ps.draw(p, "back");
    },
    draw(p) {
      if (t < BREAK) {
        for (const r of roots) {
          if (t <= r.at) continue;
          const pts = path(r, squeeze()), g = grow(r);
          root(p, pts, g, C, false, 1);
          for (const b of r.buds) {
            const q = pts[Math.floor(b * NP)], lk = clamp((t - CINCH - 0.1 - b * 0.2) / 0.25);
            if (b > g || lk <= 0 || q.z < 0) continue;
            drawLeaf(p, q.x + 2, q.y - 2, 5 * lk, 1.6, -0.6 + Math.sin(t * 5 + b * 9) * 0.2, 0.3, [G3[0], G3[1], G3[2], G3[3]]);
          }
        }
        const e = t - CINCH;
        if (e > 0 && e < 0.12) for (const [x, y] of [[-8, -6], [8, -10], [-7, -15]]) sparkle(p, x, y, 5 * (1 - e / 0.12), C[7], G3[3], 0.4);
        const w = BREAK - t;
        if (w > 0 && w < 0.05) {
          for (const r of roots) for (const q of path(r, 1)) if (q.z >= 0) p.px(q.x, q.y, WHITE);
        }
      }
      const BARK = [C[0], C[1], C[2], C[2], C[3], C[4], C[5]];
      for (const c of chips) drawRock(p, c.x, c.y, c.s, c.a, c.pts, BARK, Math.min(1, c.life / 0.25));
      ps.draw(p, "front");
      lights.draw(p);
    }
  };
}

// vendor/pixelfx/src/fx/nature/healing-bloom.js
var healing_bloom_exports = {};
__export(healing_bloom_exports, {
  create: () => create15,
  meta: () => meta18
});
var meta18 = {
  name: "Healing bloom",
  desc: "A sprout pushes up and unfurls, a bud swells and opens round a glowing golden heart in a flare of healing light; its petals lift away one by one as motes.",
  tags: ["nature", "heal", "flower", "plant", "buff", "ground", "one-shot"],
  size: [124, 120],
  origin: [62, 108],
  duration: 3.3,
  loop: false,
  fps: 30,
  bg: "ground",
  options: {
    palette: ["#0c1a10", "#173a1a", "#24582a", "#357a34", "#52a03e", "#86c84e", "#c4ec7a", "#f4ffd0"],
    petal: ["#4a1a3a", "#a8406e", "#ec8ab0", "#ffd8e8"],
    heart: ["#a8641a", "#f0b42e", "#ffe680", "#fffbe0"],
    seed: 4
  }
};
var STEM = 0.42;
var BUD = 0.75;
var OPEN2 = 1.05;
var LIFT = 1.7;
var WILT = 2.4;
var H = 36;
var NPET = 6;
function cross2(p, x, y, L5, C, a, glint2) {
  const X = Math.round(x), Y2 = Math.round(y), ins = (dx, dy) => dx === 0 && Math.abs(dy) <= L5 || dy === 0 && Math.abs(dx) <= L5;
  for (let dy = -L5 - 1; dy <= L5 + 1; dy++)
    for (let dx = -L5 - 1; dx <= L5 + 1; dx++) {
      if (ins(dx, dy)) p.dot(X + dx, Y2 + dy, glint2 && !dx && !dy ? WHITE : dy < 0 || dx < 0 ? C[6] : C[5], a);
      else if (L5 > 1 && (ins(dx - 1, dy) || ins(dx + 1, dy) || ins(dx, dy - 1) || ins(dx, dy + 1))) p.dot(X + dx, Y2 + dy, C[2], a * 0.8);
    }
  p.glow(x, y, 5 + L5 * 2, C[6], 0.35 * a);
}
function create15(o) {
  const C = fit(o.palette, 8), Pt = fit(o.petal, 4), Ht = fit(o.heart, 4), R = new Rng(o.seed), floor = () => 0;
  const ps = new Particles({ rng: R, ground: floor, sparks: [Ht[3], Ht[2], Ht[1], Ht[0]] });
  const lights = new Lights(), flying = [], glyphs = [];
  const petals = Array.from({ length: NPET }, (_, i) => ({ az: i / NPET * TAU + 0.3, off: i * 0.7 % 1, gone: false, at: LIFT + i * 0.37 % 1 * 0.55 }));
  let t = 0, popped = false, sprouted = false;
  const grow = () => ease.outCubic(clamp(t / STEM)) * (1 - ease.inCubic(clamp((t - WILT) / 0.6)));
  const sway = () => Math.sin(t * 2.6) * 1.4 * smooth(0.2, 0.6, t);
  const stem = () => {
    const g = grow(), pts = [];
    for (let i = 0; i <= 12; i++) {
      const s = i / 12;
      pts.push([Math.sin(s * 3.2) * 2.2 * s + sway() * s * s, (1 - g) * H * 1.1 - s * H]);
    }
    return pts;
  };
  const open = () => ease.outBack(clamp((t - BUD) / (OPEN2 - BUD)), 1.4);
  return {
    update(dt) {
      t += dt;
      const f = Math.min(1, dt * 120), top = stem()[12];
      if (!sprouted) {
        sprouted = true;
        for (let i = 0; i < 8; i++) ps.spawn(P.GRIT, R.range(-3, 3), -1, R.range(-40, 40), -R.range(40, 100), R.range(0.5, 0.8), R.pick([C[2], C[3]]), 1);
        for (let i = 0; i < 3; i++) ps.spawn(P.DUST, R.range(-3, 3), -1, R.sign() * R.range(10, 30), -R.range(4, 10), R.range(0.4, 0.6), C[3], R.range(1.5, 2.5));
      }
      if (t > STEM && t < BUD && R.chance(0.3 * f)) {
        const a = R.range(0, TAU), d = R.range(14, 26), x = top[0] + Math.cos(a) * d, y = top[1] - 3 + Math.sin(a) * d * 0.8;
        ps.spawn(P.STREAK, x, y, (top[0] - x) * 3.4, (top[1] - 3 - y) * 3.4, R.range(0.18, 0.26), R.chance(0.5) ? Ht[2] : C[6]);
      }
      if (!popped && t >= OPEN2 - 0.12) {
        popped = true;
        lights.add(top[0], top[1] - 3, 22, WHITE, 0.45, 0.08);
        lights.add(top[0], top[1] - 3, 70, Ht[2], 0.5, 0.8);
        for (let i = 0; i < 16; i++) {
          const a = R.range(0, TAU), sp = R.range(40, 120);
          ps.spawn(P.MOTE, top[0], top[1] - 3, Math.cos(a) * sp, Math.sin(a) * sp - 20, R.range(0.4, 0.8), R.chance(0.5) ? Ht[3] : C[7], 0.7);
        }
        for (let i = 0; i < 5; i++) ps.spawn(P.STAR, top[0] + R.range(-10, 10), top[1] - R.range(0, 14), 0, -6, R.range(0.3, 0.6), Ht[3], R.range(1, 2.4), R.range(0, 0.3));
      }
      if (t > OPEN2 && t < WILT && R.chance(0.13 * f)) glyphs.push({ x: R.range(-22, 22), y: -R.range(2, 36), t0: t, life: Math.min(R.range(0.7, 1.1), meta18.duration - 0.05 - t), L: R.chance(0.35) ? 3 : 2, seed: R.next() * 9 });
      if (t > OPEN2 - 0.1 && t < WILT && R.chance(0.35 * f)) ps.spawn(P.EMBER, R.range(-20, 20), -R.range(0, 8), R.range(-6, 6), -R.range(25, 55), Math.min(R.range(0.6, 1.1), meta18.duration - 0.05 - t), R.chance(0.6) ? C[6] : Ht[2], R.chance(0.3) ? 2 : 1);
      for (let i = glyphs.length - 1; i >= 0; i--) if (t - glyphs[i].t0 > glyphs[i].life) glyphs.splice(i, 1);
      for (const q of petals)
        if (!q.gone && t >= q.at) {
          q.gone = true;
          const e = Math.PI / 2 - 0.15, dx = Math.sin(e) * Math.cos(q.az), L5 = 10;
          flying.push({ x: top[0] + dx * L5 * 0.6, y: top[1] - 3 - Math.cos(e) * L5 * 0.6, vx: dx * 30 + R.range(-10, 10), vy: -R.range(25, 45), a: Math.atan2(-Math.cos(e), dx), va: R.range(-5, 5), fl: 0, vf: R.range(5, 9), life: Math.min(R.range(0.75, 1), meta18.duration - 0.45 - t), max: 0 });
          flying[flying.length - 1].max = flying[flying.length - 1].life;
        }
      for (let i = flying.length - 1; i >= 0; i--) {
        const q = flying[i];
        if ((q.life -= dt) <= 0) {
          ps.spawn(P.STAR, q.x, q.y, 0, -8, Math.min(0.35, meta18.duration - 0.05 - t), Pt[3], 1.8);
          flying.splice(i, 1);
          continue;
        }
        q.vx -= q.vx * 1.5 * dt;
        q.vy -= q.vy * 0.8 * dt + 10 * dt;
        q.x += q.vx * dt + Math.sin(q.fl) * 12 * dt;
        q.y += q.vy * dt;
        q.a += q.va * dt;
        q.fl += q.vf * dt;
      }
      ps.update(dt);
      lights.update(dt);
    },
    drawBack(p) {
      const bloom = smooth(OPEN2 - 0.15, OPEN2 + 0.2, t) * (1 - smooth(WILT - 0.2, WILT + 0.5, t)), top = stem()[12];
      for (let h = 0; h < 70; h += 7) p.glow(0, -h, 22, C[5], 0.12 * bloom * (1 - h / 80));
      const k = clamp((t - OPEN2 + 0.12) / 0.6);
      if (k > 0 && k < 1) band(p, 0, 0.5, 6 + 30 * ease.outCubic(k), 0.18, Math.max(1, 3 * (1 - k)), 1.1 - k, [C[3], C[5], Ht[2], Ht[3]], (g) => Math.sin(g) < 0);
      const fw = 6 + 16 * smooth(0, 0.8, t);
      for (let x = Math.floor(-fw); x <= fw; x++) {
        const u = Math.abs(x) / fw, a = Math.sqrt(1 - u) * smooth(0, 0.4, t) * (1 - smooth(WILT, WILT + 0.6, t));
        p.dot(x, 0, u < 0.3 ? C[6] : u < 0.65 ? C[5] : C[4], a);
        if (x % 5 === 0) p.glow(x, 0, 8, C[5], 0.2 * a * (1 - u));
      }
      if (t > BUD - 0.05) {
        for (const q of petals) if (Math.sin(q.az) < 0 && !q.gone) petal(p, q, top);
      }
      ps.draw(p, "back");
    },
    draw(p) {
      const pts = stem(), top = pts[12], g = grow();
      if (g > 0.02) {
        for (let i = 1; i < pts.length; i++) {
          const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
          if (y1 > 0) continue;
          p.line(x0, y0, x1, y1, C[5]);
          p.line(x0 + 1, y0, x1 + 1, y1, C[3]);
        }
        for (const [i, sd, d] of [[4, -1, 0.1], [7, 1, 0.22]]) {
          const lk = ease.outBack(clamp((t - d - 0.12) / 0.3), 1.6) * (1 - smooth(WILT, WILT + 0.5, t) * 0.4), [x, y] = pts[i];
          if (lk <= 0 || y > -1) continue;
          const la = sd < 0 ? -2.6 + 0.4 * (1 - lk) : -0.55 - 0.4 * (1 - lk);
          drawLeaf(p, x + Math.cos(la) * 6 * lk, y + Math.sin(la) * 6 * lk, 12 * lk, 3.4, la, 0.25, [C[1], C[3], C[5], C[6]]);
        }
        if (t > STEM - 0.1 && t < OPEN2 - 0.1) {
          const b = clamp((t - STEM + 0.1) / (BUD - STEM)), w = 2 + 2.5 * b, h = 3.5 + 5 * b;
          p.ellipse(top[0], top[1] - h * 0.6, w, h, (d, a) => Math.cos(a) < -0.2 ? Pt[2] : d > 0.7 ? Pt[0] : Pt[1]);
          p.glow(top[0], top[1] - h * 0.6, 8 + 8 * b, Ht[2], 0.25 * b);
        }
      }
      for (const q of petals) if (Math.sin(q.az) >= 0 && !q.gone && t > BUD - 0.05) petal(p, q, top);
      if (t > OPEN2 - 0.12 && t < WILT + 0.3) {
        const pulse3 = 0.85 + 0.15 * Math.sin(t * 9), k = 1 - smooth(WILT - 0.3, WILT + 0.3, t), cy = top[1] - 4;
        p.circle(top[0], cy, 3.3 * k, Ht[1]);
        p.circle(top[0] - 0.5, cy - 0.5, 2.2 * k, Ht[2]);
        p.px(top[0] - 1, cy - 1, Ht[3]);
        p.glow(top[0], cy, 16 * pulse3, Ht[2], 0.5 * k);
        p.glow(top[0], cy, 34, C[5], 0.2 * k);
      }
      const e = t - OPEN2 + 0.12;
      if (e > 0 && e < 0.16) sparkle(p, top[0], top[1] - 3, 10 * (1 - e / 0.16), Ht[3], Ht[2], 0.6);
      for (const q of flying) drawLeaf(p, q.x, q.y, 6, 2.2, q.a, q.fl, [Pt[0], Pt[1], Pt[2], Pt[3]], Math.min(1, q.life / 0.3));
      for (const q of glyphs) {
        const k = (t - q.t0) / q.life;
        cross2(p, q.x + Math.sin(k * 5 + q.seed) * 2, q.y - k * 24, q.L, C, Math.sin(Math.PI * k), Math.sin(k * 14 + q.seed) > 0.8);
      }
      ps.draw(p, "front");
      lights.draw(p);
    }
  };
  function petal(p, q, top) {
    const op = open(), e = lerp(0.15, Math.PI / 2 - 0.2, op), dx = Math.sin(e) * Math.cos(q.az), dz = Math.sin(e) * Math.sin(q.az), dy = -Math.cos(e);
    const L5 = lerp(8, 12, op), len2 = L5 * Math.hypot(dx, dy), ang = Math.atan2(dy, dx), back = dz < 0, cy = top[1] - 3;
    if (len2 < 1.5) return;
    drawLeaf(p, top[0] + dx * L5 * 0.5, cy + dy * L5 * 0.5, len2 + 1, 3 + (1 - Math.abs(dz)) * 0.8, ang, back ? 0.9 : 0.2, back ? [Pt[0], Pt[0], Pt[1], Pt[2]] : [Pt[0], Pt[1], Pt[2], Pt[3]]);
  }
}

// vendor/pixelfx/src/fx/nature/tornado.js
var tornado_exports = {};
__export(tornado_exports, {
  draw: () => draw4,
  drawBack: () => drawBack2,
  meta: () => meta19
});
var meta19 = {
  name: "Tornado",
  desc: "A snaking funnel of spinning wind bands under a flared, churning top that flickers with lightning; leaves and debris whirl round it front and back, dust boils at its foot.",
  tags: ["nature", "wind", "tornado", "storm", "hazard", "ground", "loop"],
  size: [196, 168],
  origin: [98, 152],
  duration: 2,
  loop: true,
  fps: 30,
  bg: "ground",
  options: {
    palette: ["#141221", "#231f33", "#36314a", "#4d4762", "#68617d", "#8a839e", "#b3adc4", "#e2def0"],
    dust: ["#2a2018", "#4e3e2e", "#76624a", "#a08a6a", "#cbb894"],
    leaves: ["#4a200c", "#a8541c", "#e8962e", "#ffd27a", "#123818", "#2f7a2a", "#6cb83a", "#c8f070"],
    height: 112,
    seed: 4
  }
};
var SY4 = 0.28;
function geo(o, t) {
  const ph = TAU * t / meta19.duration, FH2 = o.height;
  return {
    FH: FH2,
    ph,
    ax: (u) => 8.5 * Math.sin(ph - 2.6 * u) * (0.2 + 0.8 * u) + 3 * Math.sin(2 * ph + 1.3 - 4.5 * u) * u,
    rad: (u) => 3 + 20 * Math.pow(u, 1.5) + 17 * Math.pow(smooth(0.78, 1, u), 2)
  };
}
function body(p, C, Dst, g, t, seed2) {
  const { FH: FH2, ax, rad } = g;
  for (let y = -Math.ceil(FH2) + 2; y <= 0; y++) {
    const u = -y / FH2, cx = ax(u), r = rad(u), K = 2 + (rand(y, seed2) < 0.35 ? 1 : 0), rot = TAU * K * t / meta19.duration;
    const fade = Math.min(1, u * 8 + 0.25) * (1 - smooth(0.9, 1.02, u));
    for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
      const c = (x + 0.5 - cx) / r;
      if (Math.abs(c) > 1) continue;
      const n = tileNoise((Math.acos(c) + rot) * 6 / TAU, y * 0.34, 6, 0, seed2), v = -c * 0.55 + 0.15 + n * 0.55;
      let col = v > 0.6 ? C[6] : v > 0.28 ? C[5] : v > -0.05 ? C[4] : v > -0.4 ? C[3] : C[2];
      if (u < 0.3) col = mix(col, Dst[v > 0.3 ? 3 : v > -0.2 ? 2 : 1], 0.7 * (1 - u / 0.3));
      p.blend(x, y, col, (0.14 + 0.36 * Math.sqrt(1 - c * c)) * fade);
    }
  }
}
function bands(p, C, g, t, seed2, back) {
  const { FH: FH2, ax, rad } = g;
  for (let j = 0; j < 58; j++) {
    const R = rng(seed2, j), u = (j + R.range(0.1, 0.9)) / 58, K = R.int(2, 4), span = R.range(0.7, 2.1), lvl = R.next();
    const cx = ax(u), r = rad(u) * R.range(1, 1.1), y0 = -u * FH2, head3 = R.range(0, TAU) + TAU * K * t / meta19.duration;
    if (u > 0.97) continue;
    for (let s = 0; s <= span; s += 0.5 / Math.max(2, r)) {
      const th = head3 - s, sn = Math.sin(th);
      if (sn > 0 === back) continue;
      const k = s / span, x = cx + r * Math.cos(th), y = y0 + r * SY4 * sn, lit = Math.cos(th) < 0.2;
      let i = lvl < 0.18 ? 2 : k < 0.15 && lvl > 0.55 ? 7 : k < 0.45 ? lit ? 6 : 5 : lit ? 5 : 4;
      if (back) i = Math.max(1, i - 2);
      if (k < 0.5) p.dot(x, y, C[i]);
      else p.blend(x, y, C[i], 2 * (1 - k));
    }
    if (!back && lvl > 0.6 && Math.sin(head3) > 0) {
      const hx = cx + r * Math.cos(head3), hy = y0 + r * SY4 * Math.sin(head3);
      p.dot(hx, hy, WHITE);
      p.glow(hx, hy, 5, C[6], 0.3);
    }
  }
}
function blob(p, cx, cy, rx, ry, c, a) {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
      if (dx * dx + dy * dy <= 1) p.blend(x, y, c, a);
    }
}
function crown(p, C, g, t, seed2, back, flash) {
  const { FH: FH2, ax, rad } = g, cx = ax(1), r = rad(1), L5 = (c) => mix(c, C[7], flash * 0.6), y0 = -FH2 - 3;
  if (back) {
    blob(p, cx, y0 + 1, r * 0.85, 6, C[1], 0.6);
    blob(p, cx - 4, y0 - 3, r * 0.6, 3.5, L5(C[3]), 0.45);
  }
  for (let j = 0; j < 16; j++) {
    const R = rng(seed2, j), rr = r * R.range(0.4, 1.15), K = R.int(1, 2), span = R.range(1.4, 2.8), head3 = R.range(0, TAU) + TAU * K * t / meta19.duration;
    const th0 = R.range(3.2, 6), lift = R.range(-4, 3) - (1 - rr / (r * 1.15)) * 5;
    for (let s2 = 0; s2 <= span; s2 += 0.6 / rr) {
      const th = head3 - s2, sn = Math.sin(th);
      if (sn > 0 === back) continue;
      const k = s2 / span, th2 = th0 * Math.sin(Math.PI * Math.pow(1 - k, 0.7)), x = cx + rr * Math.cos(th), y = y0 + lift + rr * SY4 * sn;
      const T = Math.max(1, Math.round(th2)), d = back ? 1 : 0, lit = Math.cos(th) < 0.3;
      for (let i = 0; i < T; i++) {
        const c = i === 0 ? L5(C[(lit ? 6 : 5) - d]) : i === T - 1 && T > 2 ? C[1] : L5(C[(i === 1 ? 4 : 3) - d]);
        p.blend(x, y - T / 2 + i, c, (0.55 + 0.35 * (1 - k)) * (back ? 0.75 : 1));
      }
    }
  }
}
function debris(p, C, L5, g, t, seed2, back, S) {
  const { FH: FH2, ax, rad } = g;
  cycle(t, meta19.duration, 24, seed2, (q) => q.range(1.3, 1.95), (age, life, R, i) => {
    const k = age / life, sk = R.range(0.15, 0.3), q = clamp((k - sk) / (1 - sk)), u = lerp(0.03, 0.98, Math.pow(q, 0.85));
    const th = R.range(0, TAU) + R.range(2, 3.2) * TAU * k, sn = Math.sin(th);
    if (sn > 0 === back) return;
    const fling = smooth(0.78, 1, q), inward = 1 - smooth(0, sk, k), far2 = R.range(26, 44);
    const rr = lerp(Math.min(68, rad(u) * (1.12 + fling * 1.1) + R.range(2, 7)), far2, inward), x = ax(u) + rr * Math.cos(th), y = Math.min(-1, -u * FH2 + rr * SY4 * sn - fling * 8);
    const a = Math.min(1, k * 8) * (1 - smooth(0.85, 1, k)), kind = R.next(), spin = R.range(-14, 14) * age, dk = back ? 1 : 0;
    if (kind < 0.62) {
      const o = R.next() < 0.5 ? 0 : 4, pal = [L5[o], L5[o + 1], L5[o + 2 - dk], L5[o + 3 - dk]];
      drawLeaf(p, x, y, R.range(6, 9), R.range(1.8, 2.6), spin, age * R.range(5, 10), pal, a);
    } else if (kind < 0.8) {
      const ca = Math.cos(spin) * 2.5, sa = Math.sin(spin) * 2.5;
      p.line(x - ca, y - sa, x + ca, y + sa, back ? L5[0] : L5[1], a);
      p.dot(x + ca, y + sa, L5[2], a);
    } else drawRock(p, x, y, R.range(1.6, 2.6), spin, stoneShape(R, 5), S, a);
  });
}
function skirt(p, D9, g, t, seed2, back) {
  const cx0 = g.ax(0);
  cycle(t, meta19.duration, 40, seed2, (q) => q.range(0.7, 1.3), (age, life, R) => {
    const k = age / life, th = R.range(0, TAU) + R.range(5, 9) * age, sn = Math.sin(th);
    if (sn > 0 === back) return;
    const rr = 4 + k * R.range(14, 28), x = cx0 + rr * Math.cos(th), y = -1.5 - k * R.range(4, 16) + rr * 0.3 * sn, s = R.range(3, 6) * (0.6 + 0.8 * k);
    const a = Math.min(1, k * 6) * (1 - k) * 0.6;
    p.disc(x, y + s * 0.2, s, D9[back ? 1 : 2], a);
    p.disc(x - s * 0.2, y - s * 0.3, s * 0.55, D9[back ? 2 : 3], a * 0.8);
  });
  if (back) return;
  cycle(t, meta19.duration, 16, seed2 + 7, (q) => q.range(0.35, 0.6), (age, life, R) => {
    const th = R.range(0, TAU), v = R.range(25, 55), x = cx0 + Math.cos(th) * (4 + v * age), y = Math.sin(th) * 2 - R.range(40, 80) * age + 260 * age * age;
    if (y < 0.5) p.dot(x, Math.min(0, y), R.next() < 0.5 ? D9[3] : D9[4], 1 - age / life);
  });
  for (let j = 0; j < 7; j++) {
    const R = rng(seed2 + 3, j), rr = R.range(12, 28), th0 = R.range(0, TAU) + TAU * 3 * t / meta19.duration, span = R.range(0.5, 1.1);
    for (let s = 0; s < span; s += 0.6 / rr) {
      const th = th0 - s;
      p.dot(cx0 + rr * Math.cos(th), 0.5 + rr * 0.18 * Math.sin(th), D9[s < span * 0.4 ? 3 : 2], 1 - s / span);
    }
  }
}
function flashAt(t) {
  const q = t / meta19.duration;
  return Math.max(0, 1 - Math.abs(q - 0.62) / 0.025) + 0.6 * Math.max(0, 1 - Math.abs(q - 0.69) / 0.015);
}
function drawBack2(p, t, o) {
  const C = fit(o.palette, 8), D9 = fit(o.dust, 5), g = geo(o, t), f = flashAt(t);
  skirt(p, D9, g, t, o.seed * 5 + 1, true);
  crown(p, C, g, t, o.seed * 7 + 2, true, f);
  bands(p, C, g, t, o.seed * 3 + 5, true);
  debris(p, C, fit(o.leaves, 8), g, t, o.seed * 11 + 3, true, C);
  body(p, C, D9, g, t, o.seed);
}
function draw4(p, t, o) {
  const C = fit(o.palette, 8), D9 = fit(o.dust, 5), g = geo(o, t), f = flashAt(t), cx = g.ax(1);
  bands(p, C, g, t, o.seed * 3 + 5, false);
  crown(p, C, g, t, o.seed * 7 + 2, false, f);
  skirt(p, D9, g, t, o.seed * 5 + 1, false);
  debris(p, C, fit(o.leaves, 8), g, t, o.seed * 11 + 3, false, C);
  p.glowLine(g.ax(0.1), -g.FH * 0.1, cx, -g.FH * 0.9, 26, C[5], 0.08);
  p.glow(g.ax(0), -2, 30, D9[3], 0.12);
  if (f > 0.05) {
    const R = rng(o.seed, 99, Math.floor(t / meta19.duration * 7)), path2 = bolt(R, cx - 18, -g.FH - 6, cx + 16, -g.FH + 2, { jag: 0.3, depth: 3 });
    p.polyline(path2, f > 0.6 ? WHITE : C[7], Math.min(1, f * 1.5));
    p.glow(cx, -g.FH - 2, 70, C[7], 0.45 * f);
  }
}

// vendor/pixelfx/src/fx/pickups/heart-pickup.js
var heart_pickup_exports = {};
__export(heart_pickup_exports, {
  draw: () => draw5,
  drawBack: () => drawBack3,
  meta: () => meta20
});

// vendor/pixelfx/src/fx/pickups/_lib.js
var Layer = class {
  constructor(w = 64, h = 64) {
    this.f = createFrame(w, h);
    this.q = new Painter(this.f);
    this.tmp = new Uint32Array(w * h);
  }
  /** Clear it and put its top-left at local (x0, y0). Returns the layer's painter. */
  begin(x0, y0) {
    const f = this.f;
    f.ox = Math.floor(x0);
    f.oy = Math.floor(y0);
    f.color.fill(0);
    f.light.fill(0);
    return this.q.reset().place(0, 0);
  }
  idx(x, y) {
    const f = this.f, i = Math.floor(x) - f.ox, j = Math.floor(y) - f.oy;
    return i < 0 || j < 0 || i >= f.w || j >= f.h ? -1 : j * f.w + i;
  }
  get(x, y) {
    const i = this.idx(x, y);
    return i < 0 ? 0 : this.f.color[i];
  }
  set(x, y, c) {
    const i = this.idx(x, y);
    if (i >= 0) this.f.color[i] = c;
  }
  /** Fill each pixel from fn(x, y) at the pixel's center (x + 0.5, y + 0.5): return a color or 0. */
  fill(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= y1; y++)
      for (let x = Math.floor(x0); x <= x1; x++) {
        const c = fn(x + 0.5, y + 0.5);
        if (c) this.set(x, y, c);
      }
  }
  /** A 1 px outline around everything drawn: c is a color or fn(x, y, neighbour color). corners adds diagonals. */
  outline(c, corners = false) {
    const f = this.f, C = f.color, T = this.tmp, w = f.w, h = f.h;
    T.fill(0);
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const k = j * w + i;
        if (C[k]) continue;
        let n = i > 0 && C[k - 1] || i < w - 1 && C[k + 1] || j > 0 && C[k - w] || j < h - 1 && C[k + w];
        if (!n && corners) n = i > 0 && j > 0 && C[k - w - 1] || i < w - 1 && j > 0 && C[k - w + 1] || i > 0 && j < h - 1 && C[k + w - 1] || i < w - 1 && j < h - 1 && C[k + w + 1];
        if (n) T[k] = typeof c === "function" ? c(i + f.ox, j + f.oy, n) : c;
      }
    for (let k = 0; k < w * h; k++) if (T[k]) C[k] = T[k];
    return this;
  }
  /** Recolor every drawn pixel: fn(x, y, c) returns the new color. */
  map(fn) {
    const f = this.f, C = f.color;
    for (let k = 0; k < C.length; k++) if (C[k]) C[k] = fn(k % f.w + f.ox, Math.floor(k / f.w) + f.oy, C[k]) || C[k];
    return this;
  }
  /** Stamp the layer onto p, offset by (dx, dy), at alpha a (dithered); clip [x0, x1] keeps x0 <= x < x1. */
  draw(p, dx = 0, dy = 0, a = 1, clip = null) {
    const f = this.f, C = f.color;
    for (let k = 0; k < C.length; k++) {
      if (!C[k]) continue;
      const x = k % f.w + f.ox + dx;
      if (clip && (x < clip[0] || x >= clip[1])) continue;
      p.dot(x, Math.floor(k / f.w) + f.oy + dy, C[k], a);
    }
    return this;
  }
};
var SHADOW = hex("#100e17");
function pillow(L5, x0, y0, x1, y1, sdf, color, { bevel = 3, light = [-0.5, -0.6, 0.62], clip = null } = {}) {
  L5.fill(x0, y0, x1, y1, (x, y) => {
    const d = sdf(x, y);
    if (d > 0 || clip && clip(x, y)) return 0;
    const e = -d;
    let gx = sdf(x + 0.5, y) - sdf(x - 0.5, y), gy = sdf(x, y + 0.5) - sdf(x, y - 0.5);
    const gl = Math.hypot(gx, gy) || 1;
    gx /= gl;
    gy /= gl;
    const k = Math.max(0, 1 - e / bevel) * 1.25, sn = Math.sin(k), cs = Math.cos(k);
    return color(gx * sn * light[0] + gy * sn * light[1] + cs * light[2], e, x, y);
  });
}
function heartSdf(x, y, cx, cy, w, h = w) {
  const S = w / 1.14, X = (x - cx) / S, Y2 = -(y - cy) / (h / 1.14) + 0.12;
  const q = X * X + Y2 * Y2 - 1, f = q * q * q - X * X * Y2 * Y2 * Y2;
  const gx = 6 * X * q * q - 2 * X * Y2 * Y2 * Y2, gy = 6 * Y2 * q * q - 3 * X * X * Y2 * Y2;
  return f / Math.max(Math.hypot(gx, gy), 0.6) * S;
}
var INK3 = hex("#0b0814");
function blobShadow(p, x, rx, k = 1, y = 0) {
  if (rx < 0.8 || k <= 0) return;
  for (let i = Math.floor(x - rx); i <= Math.ceil(x + rx); i++) {
    const u = Math.abs(i + 0.5 - x) / rx;
    if (u > 1) continue;
    const a = k * (1 - u * u);
    p.dot(i, y, INK3, a * 1.1);
    if (u < 0.6) p.dot(i, y + 1, INK3, a * 0.6);
  }
}
function glint(p, x, y, arm2, c, k = 0.4, tip = scale(c, 0.8)) {
  const n = Math.round(arm2), X = Math.floor(x), Y2 = Math.floor(y);
  if (n < 0) return;
  for (let d = 1; d <= n; d++) {
    const cc = d === n && n > 1 ? tip : c;
    p.px(X + d, Y2, cc), p.px(X - d, Y2, cc), p.px(X, Y2 + d, cc), p.px(X, Y2 - d, cc);
  }
  p.px(X, Y2, n > 0 ? WHITE : c);
  p.glow(X + 0.5, Y2 + 0.5, 3 + n * 2.5, c, k);
}
function pool(p, x, y, rx, ry, c, k) {
  if (k <= 4e-3 || rx < 1) return;
  p.shade(x - rx, y - ry, x + rx, y + ry, (px, py, out) => {
    const dx = (px - x) / rx, dy = (py - y) / ry, d = dx * dx + dy * dy;
    if (d >= 1) return;
    const f = 1 - Math.sqrt(d);
    out.l = c;
    out.k = f * f * k;
  });
}
function coin(L5, p, x, y, r, ax, spin, C, white = false, a = 1, snap = true) {
  const X = snap ? Math.round(x) : x, Y2 = snap ? Math.round(y) : y, cs = Math.cos(spin), sn = Math.sin(spin);
  const b = Math.max(0.5, r * Math.abs(cs)), th = 1.2 * sn * Math.sign(cs || 1), ca = Math.cos(ax), sa = Math.sin(ax);
  const face = Math.abs(cs), R = Math.ceil(r) + 2;
  L5.begin(Math.floor(X) - R, Math.floor(Y2) - R);
  L5.fill(Math.floor(X) - R, Math.floor(Y2) - R, Math.floor(X) + R, Math.floor(Y2) + R, (px, py) => {
    const dx = px - X, dy = py - Y2, u = dx * ca + dy * sa, w = -dx * sa + dy * ca;
    const ef = Math.hypot(u / r, w / b), er = Math.hypot(u / r, (w - th) / b);
    if (white && (ef <= 1 || er <= 1)) return WHITE;
    if (ef <= 1) {
      const lit = -(dx * 0.62 + dy * 0.78) / Math.max(1, Math.hypot(dx, dy)), dim = face < 0.45 ? 1 : 0;
      if (b < 1.1) return lit > 0 ? C[6] : C[4];
      if (ef > 0.72) return C[(lit > 0.3 ? 6 : lit > -0.35 ? 5 : 3) - dim];
      if (b > 2.2 && ef > 0.42) return C[(lit > 0.2 ? 4 : 5) - dim];
      if (face > 0.6 && lit > 0.5) return C[7];
      return C[5 - dim];
    }
    if (er <= 1) return Math.abs(w - th) < Math.abs(w) ? C[2] : C[3];
    return 0;
  });
  L5.outline(C[1]).draw(p, 0, 0, a);
}
function gemlet(L5, p, x, y, r, ang, G3, white = false, a = 1) {
  const X = Math.round(x), Y2 = Math.round(y), ca = Math.cos(ang), sa = Math.sin(ang), n = G3.length, R = Math.ceil(r * 1.4) + 2;
  const ct = r * 0.75, tw = r * 0.5, pv = r * 1.3;
  L5.begin(X - R, Y2 - R);
  L5.fill(X - R, Y2 - R, X + R - 1, Y2 + R - 1, (px, py) => {
    const dx = px - X, dy = py - Y2, u = dx * ca + dy * sa, w = -dx * sa + dy * ca;
    let facet;
    if (w < 0) {
      if (w < -ct || Math.abs(u) > r - -w / ct * (r - tw)) return 0;
      facet = w < -ct * 0.45 && Math.abs(u) < tw * 0.95 ? 0 : u < 0 ? 1 : 2;
    } else {
      if (w > pv || Math.abs(u) > r * (1 - w / pv)) return 0;
      facet = Math.abs(u) < 0.5 ? 4 : u < 0 ? 3 : 5;
    }
    if (white) return WHITE;
    const N7 = [[0, -1], [-0.7, -0.7], [0.7, -0.7], [-0.6, 0.8], [0, 1], [0.6, 0.8]][facet];
    const nx = N7[0] * ca - N7[1] * sa, ny = N7[0] * sa + N7[1] * ca, l = -(nx * 0.62 + ny * 0.78);
    if (facet === 0 && l > 0.3 && u < 0) return WHITE;
    return l > 0.6 ? G3[n - 1] : l > 0.2 ? G3[n - 2] : l > -0.2 ? G3[n - 3] : l > -0.6 ? G3[n - 4] : G3[n - 5];
  });
  L5.outline(G3[0]).draw(p, 0, 0, a);
}

// vendor/pixelfx/src/fx/pickups/heart-pickup.js
var meta20 = {
  name: "Heart pickup",
  desc: "A plump glossy heart hovering over its shadow beats lub-dub: a big squash and stretch, a smaller echo, light and a thin ring pulsing out, tiny hearts drifting off.",
  tags: ["pickup", "heart", "health", "life", "loop"],
  size: [56, 60],
  origin: [28, 52],
  duration: 1.2,
  loop: true,
  fps: 30,
  bg: "ground",
  options: { palette: ["#1a0408", "#4a0a14", "#8a1222", "#d02436", "#ff4a56", "#ff8a8e", "#ffd0cc", "#ffffff"], seed: 4 }
};
var L = new Layer(40, 40);
var HOVER = 18;
var W2 = 7.2;
var INK4 = hex("#12060c");
var MINI2 = [".a.a.", "abbba", ".aba.", "..a.."];
var LUB = 0.04;
var DUB = 0.24;
var beat2 = (ph, at3, s) => {
  const u = ph - at3;
  if (u < 0 || u > 0.3) return 0;
  return s * Math.exp(-u * 16) * Math.cos(u * 34);
};
var pulse = (ph) => beat2(ph, LUB, 1) + beat2(ph, DUB, 0.55) + beat2(ph + 1, LUB, 1);
function drawBack3(p, t, o) {
  const C = fit(o.palette, 8), ph = t / meta20.duration, y = -HOVER - 1.2 * Math.sin(ph * TAU);
  blobShadow(p, 0, 8 + 1.5 * pulse(ph), 0.8);
  cycle(t, meta20.duration, 4, o.seed, 0.95, (age, life, r, i) => {
    const side = i % 2 ? 1 : -1, k = age / life;
    const x = side * (r.range(2, 5) + age * r.range(9, 15)) + Math.sin(age * 7 + r.range(0, TAU)) * 1.5, yy = y - 5 - age * r.range(14, 19);
    const a = Math.min(1, age / 0.12) * (1 - k * k);
    p.sprite(MINI2, { a: k < 0.5 ? C[5] : C[4], b: k < 0.3 ? WHITE : C[6] }, Math.round(x - 2.5), Math.round(yy - 2), { a: a * 1.3 });
    p.glow(x, yy, 5, C[4], 0.3 * a);
  });
}
function draw5(p, t, o) {
  const C = fit(o.palette, 8), ph = t / meta20.duration, y = -HOVER - 1.2 * Math.sin(ph * TAU), b = pulse(ph);
  const sx = 1 + 0.16 * b, sy = 1 - 0.13 * b, cy = Math.round(y);
  p.glow(0, cy, 22 + 6 * Math.max(0, b), C[4], 0.26 + 0.3 * Math.max(0, b));
  L.begin(-20, cy - 20);
  pillow(L, -12, cy - 11, 12, cy + 11, (x, yy) => heartSdf(x, yy, 0, cy, W2 * sx, W2 * sy), (lt, e) => {
    if (lt > 0.92 && e > 1.2) return WHITE;
    return lt > 0.8 ? C[6] : lt > 0.6 ? C[5] : lt > 0.38 ? C[4] : lt > 0.12 ? C[3] : C[2];
  }, { bevel: 3.6 });
  L.outline(INK4).draw(p);
  const u = ((ph - LUB) % 1 + 1) % 1;
  if (u < 0.28) {
    const k = u / 0.28, r = 9 + 8 * (1 - (1 - k) ** 3);
    p.ring(0, cy, r, 1, k < 0.2 ? C[6] : C[5], 0.85 * (1 - k));
    p.glowRing(0, cy, r, 4, C[4], 0.25 * (1 - k));
  }
  const g = ((ph - LUB - 0.08) % 0.5 + 0.5) % 0.5;
  if (g < 0.12) glint(p, -3.5, cy - 4, 2.6 * Math.sin(g / 0.12 * Math.PI), WHITE, 0.45);
}

// vendor/pixelfx/src/fx/pickups/potion.js
var potion_exports = {};
__export(potion_exports, {
  draw: () => draw6,
  drawBack: () => drawBack4,
  meta: () => meta21
});
var meta21 = {
  name: "Potion",
  desc: "A round glass flask of glowing brew rocks in the air: the brew sloshes behind the rock, bubbles rise and pop, light glows through the glass, wisps curl off the cork.",
  tags: ["pickup", "potion", "flask", "brew", "magic", "loop"],
  size: [56, 72],
  origin: [28, 64],
  duration: 2.4,
  loop: true,
  fps: 30,
  bg: "ground",
  options: { palette: ["#1a0516", "#3d0a33", "#701560", "#b0228f", "#f53cd1", "#ff86e6", "#ffd2f6", "#ffffff"], seed: 5 }
};
var RB = 7;
var HOVER2 = 17;
var NECK = 2;
var LIP = -12;
var CORK_TOP = -16;
var INK5 = hex("#120d1a");
var GLASS = hex("#2a2236");
var CORK = ["#2a160c", "#4e2c16", "#7a4a26", "#a8703a", "#d09a5a"].map(hex);
var L2 = new Layer(40, 44);
var pose2 = (ph) => ({ y: -HOVER2 - 1.4 * Math.sin(ph * TAU), tilt: 0.13 * Math.sin(ph * TAU + 0.4) });
var surface = (x, ph) => -0.5 + 0.17 * Math.sin(ph * TAU - 0.9) * x + 0.45 * Math.sin(x * 0.85 + ph * TAU * 3);
function flask(p, C, t, ph, cy, tilt, seed2) {
  const ct = Math.cos(tilt), st = Math.sin(tilt);
  L2.begin(-20, Math.floor(cy) - 22);
  L2.fill(-20, Math.floor(cy) - 22, 19, Math.floor(cy) + 12, (px, py) => {
    const wx = px, wy = py - cy, fx = wx * ct + wy * st, fy = -wx * st + wy * ct, d = Math.hypot(fx, fy);
    if (fy < LIP - 0.5 && fy >= CORK_TOP && Math.abs(fx) <= NECK + 0.2) return CORK[fy < CORK_TOP + 1 ? 4 : fx < -0.6 ? 3 : fx > 1 ? 1 : 2];
    if (fy >= LIP - 0.5 && fy < LIP + 1 && Math.abs(fx) <= NECK + 1.4) return fx < 0 ? mix(WHITE, C[6], 0.4) : mix(GLASS, C[5], 0.45);
    const inNeck = fy >= LIP + 1 && fy < -RB + 2 && Math.abs(fx) <= NECK + 0.6;
    if (d > RB && !inNeck) return 0;
    const wall = inNeck ? Math.abs(fx) > NECK - 0.5 : d > RB - 1;
    const s = surface(wx, ph), depth = wy - s;
    if (!wall && !inNeck && depth > 0) {
      const core = 1 - Math.hypot(wx * 0.85, wy - 1.8) / RB;
      if (depth < 0.9) return wx < -1.5 && wx > -4.5 ? WHITE : C[6];
      let k = core > 0.62 ? 5 : core > 0.38 ? 4 : core > 0.18 ? 3 : 2;
      if (depth < 1.9 && k < 5) k++;
      if (wx > 1.5 && wy > 2) k--;
      return C[Math.max(2, Math.min(6, k))];
    }
    if (wall) {
      const lit = (-fx * 0.75 - fy * 0.66) / Math.max(1, d);
      if (inNeck) return fx < 0 ? mix(GLASS, C[6], 0.55) : mix(GLASS, C[5], 0.3);
      if (lit > 0.82) return mix(WHITE, C[6], 0.3);
      if (lit > 0.3) return mix(GLASS, C[6], 0.5);
      return depth > 0 ? C[3] : mix(GLASS, C[5], 0.28);
    }
    return GLASS;
  });
  L2.outline(INK5).draw(p);
  for (let a = 3.45; a < 4.35; a += 0.04) {
    const lx = Math.cos(a + tilt) * (RB - 2.2), ly = Math.sin(a + tilt) * (RB - 2.2);
    p.px(lx, cy + ly, a > 3.7 && a < 4.1 ? WHITE : mix(WHITE, C[6], 0.5));
  }
  p.px(Math.round(2 * Math.cos(tilt) + 3 * Math.sin(tilt)), Math.round(cy - 3), WHITE);
  cycle(t, meta21.duration, 10, seed2, (g) => g.range(0.7, 1.3), (age, life, r) => {
    const x0 = r.range(-4, 4), r0 = r.range(0.6, 1.7), vy = r.range(7, 13);
    const x = x0 + Math.sin(age * r.range(5, 9) + r.range(0, TAU)) * 0.7, y = cy + 5.5 - vy * age, ph2 = (t + age) / meta21.duration;
    const top = cy + surface(x, ph2);
    if (y > top + 0.8) {
      const rr = r0 * (0.7 + 0.5 * (age / life));
      if (Math.hypot(x, y - cy) > RB - 1.5) return;
      if (rr < 0.95) p.px(x, y, C[6]);
      else {
        p.px(x, y, C[3]), p.px(x + 1, y, C[6]), p.px(x, y - 1, WHITE), p.px(x + 1, y - 1, C[6]);
        if (rr > 1.4) p.px(x - 1, y, C[5]), p.px(x, y + 1, C[4]);
      }
      p.glow(x + 0.5, y, 3, C[6], 0.15);
    } else {
      const k = clamp((top + 0.8 - y) / 3);
      if (k >= 1) return;
      for (let a = Math.PI; a < TAU; a += 0.6) p.dot(x + Math.cos(a) * (1 + k * 2), top - 0.5 + Math.sin(a) * (1 + k * 2) * 0.5, k < 0.5 ? WHITE : C[6], 1.2 - k);
      p.dot(x - 1, top - 1.5 - k * 3, C[6], 1 - k), p.dot(x + 1.5, top - 2 - k * 4, WHITE, 1 - k);
    }
  });
}
function drawBack4(p, t, o) {
  const C = fit(o.palette, 8), ph = t / meta21.duration, { y } = pose2(ph);
  blobShadow(p, 0, 7.5, 0.8 - (-y - HOVER2 + 1.4) * 0.06);
  pool(p, 0, 0.5, 18, 3, C[5], 0.3);
  cycle(t, meta21.duration, 7, o.seed + 1, (g) => g.range(1.2, 1.8), (age, life, r) => {
    const side = r.sign(), f = r.range(3, 4.5), ph0 = r.range(0, TAU), vy = r.range(11, 16), x0 = r.range(-1, 1);
    const at3 = (a) => [x0 + Math.sin(a * f + ph0) * (0.8 + a * 3.2) * side, y + CORK_TOP - 1 - a * vy];
    for (let i = 0; i < 9; i++) {
      const a = age - i * 0.04;
      if (a < 0) break;
      const [x, yy] = at3(a), k = (1 - a / life) * Math.min(1, a / 0.15) * (1 - i / 9);
      p.dot(x, yy, i === 0 ? WHITE : i < 3 ? C[6] : C[5], k * 1.4);
      if (i === 0) p.glow(x, yy, 4, C[5], 0.3 * k);
    }
  });
}
function draw6(p, t, o) {
  const C = fit(o.palette, 8), ph = t / meta21.duration, { y, tilt } = pose2(ph);
  p.glow(0, y + 1.5, 26, C[4], 0.22);
  flask(p, C, t, ph, y, tilt, o.seed);
  p.glow(0, y + 2, 10, C[5], 0.38 + 0.08 * Math.sin(ph * TAU * 2));
  const g = (ph + 0.2) % 0.5 / 0.5;
  if (g < 0.16) glint(p, -4, y - 4, 2.6 * Math.sin(g / 0.16 * Math.PI), WHITE, 0.4);
}

// vendor/pixelfx/src/fx/pickups/xp-orb.js
var xp_orb_exports = {};
__export(xp_orb_exports, {
  draw: () => draw7,
  drawBack: () => drawBack5,
  meta: () => meta22
});
var meta22 = {
  name: "XP orb",
  desc: "A small glowing orb races a figure-eight, a comet tail tapering behind it along its path, flecks shed from the tail winking out, its light following it over the floor.",
  tags: ["pickup", "xp", "orb", "experience", "energy", "loop"],
  size: [72, 56],
  origin: [36, 48],
  duration: 1.8,
  loop: true,
  fps: 30,
  bg: "ground",
  options: { palette: ["#0c1806", "#1e3a0a", "#36620e", "#5c9614", "#8cd024", "#c4f060", "#effcc0", "#ffffff"], seed: 2 }
};
var A = 16;
var B2 = 9;
var HOVER3 = 20;
var TAIL = 0.48;
var INK6 = hex("#0a1406");
var at = (t) => {
  const a = t / meta22.duration * TAU;
  return [A * Math.sin(a), -HOVER3 + B2 * Math.sin(a) * Math.cos(a) - 1.2 * Math.cos(a * 2)];
};
function drawBack5(p, t, o) {
  const C = fit(o.palette, 8), [x, y] = at(t);
  blobShadow(p, x, 3.5, 0.55);
  pool(p, x, 0.5, 14, 3, C[5], 0.3);
  cycle(t, meta22.duration, 16, o.seed, (g) => g.range(0.35, 0.7), (age, life, r) => {
    const [fx, fy] = at(t - age), k = 1 - age / life, tw = Math.sin(age * r.range(20, 30) + r.range(0, TAU));
    const x2 = fx + r.range(-2, 2) + age * r.range(-6, 6), y2 = fy + r.range(-2, 2) + age * r.range(4, 10);
    if (tw * k > -0.2) p.px(x2, y2, tw > 0.6 && k > 0.5 ? WHITE : k > 0.5 ? C[6] : C[5]);
    p.glow(x2 + 0.5, y2 + 0.5, 3, C[5], 0.3 * k);
  });
}
function draw7(p, t, o) {
  const C = fit(o.palette, 8), [x, y] = at(t), beat4 = 0.5 + 0.5 * Math.sin(t / meta22.duration * TAU * 3);
  const n = 60;
  for (let i = n; i >= 1; i--) {
    const u = i / n, [tx, ty] = at(t - u * TAIL), r = 3.1 * Math.pow(1 - u, 1.1);
    const c = u < 0.25 ? C[5] : u < 0.55 ? C[4] : C[3];
    if (r > 0.6) p.circle(tx, ty, r, c, u < 0.7 ? 1 : (1 - u) * 3.3);
    else p.dot(tx, ty, c, (1 - u) * 3);
    if (i % 6 === 0) p.glow(tx, ty, 7 * (1 - u) + 2, C[5], 0.24 * (1 - u));
  }
  for (let i = Math.floor(n * 0.6); i >= 1; i--) {
    const u = i / n, [tx, ty] = at(t - u * TAIL);
    p.dot(tx, ty, u < 0.2 ? WHITE : C[6], (0.6 - u) * 4);
  }
  const X = Math.round(x), Y2 = Math.round(y);
  p.circle(X, Y2, 4.4, INK6);
  p.circle(X, Y2, 3.6, (d, a) => d > 0.72 ? Math.cos(a + 2.4) > 0.3 ? C[5] : C[3] : d > 0.4 ? Math.cos(a + 2.4) > -0.2 ? C[6] : C[5] : WHITE);
  p.px(X - 2, Y2 - 2, WHITE), p.px(X - 1, Y2 - 2, C[7]);
  p.glow(x, y, 16 + 3 * beat4, C[5], 0.36 + 0.14 * beat4);
  const g = t / meta22.duration * 3 % 1;
  if (g < 0.12) glint(p, X - 2, Y2 - 2, 2.4 * Math.sin(g / 0.12 * Math.PI), WHITE, 0.4);
}

// vendor/pixelfx/src/fx/pickups/collect-burst.js
var collect_burst_exports = {};
__export(collect_burst_exports, {
  create: () => create16,
  meta: () => meta23
});
var meta23 = {
  name: "Collect burst",
  desc: "The moment of pickup: a white flash and a cross of light, a thin ring snapping out ahead of a softer one, twinkles thrown wide on curving paths that brake, hang and wink out.",
  tags: ["pickup", "collect", "burst", "sparkle", "reward", "one-shot"],
  size: [112, 108],
  origin: [56, 94],
  duration: 1.35,
  loop: false,
  fps: 30,
  bg: "ground",
  options: { palette: ["#1a0516", "#3d0a33", "#701560", "#b0228f", "#f53cd1", "#ff86e6", "#ffd2f6", "#ffffff"], seed: 3 }
};
var CY2 = -30;
function create16(o) {
  const C = fit(o.palette, 8), R = new Rng(o.seed), lights = new Lights();
  lights.add(0, CY2, 36, C[5], 0.85, 0.32);
  lights.add(0, CY2, 14, WHITE, 0.75, 0.08);
  const stars = Array.from({ length: 14 }, (_, i) => {
    const a = i / 14 * TAU + R.range(-0.2, 0.2), sp = R.range(145, 225) * (i % 3 === 0 ? 1.12 : 0.85);
    return { x: 0, y: CY2, a, sp, turn: (i % 2 ? 1 : -1) * R.range(2.5, 5), life: R.range(0.75, 1.15), age: 0, size: i % 3 === 0 ? 2.6 : R.range(1.2, 2), tr: [], c: i % 4 === 0 ? WHITE : i % 2 ? C[6] : C[5], ph: R.range(0, TAU) };
  });
  const motes2 = Array.from({ length: 7 }, () => ({ x: R.range(-8, 8), y: CY2 + R.range(-4, 6), vy: -R.range(12, 30), life: R.range(0.5, 0.9), d: R.range(0.05, 0.25), w: R.range(0, TAU) }));
  let t = 0;
  return {
    update(dt) {
      t += dt;
      for (const s of stars) {
        if (s.age > s.life) continue;
        s.age += dt;
        s.tr.unshift([s.x, s.y]);
        if (s.tr.length > 4) s.tr.pop();
        s.a += s.turn * dt * Math.max(0, 1 - s.age * 1.5);
        s.sp -= s.sp * 4.3 * dt;
        s.x += Math.cos(s.a) * s.sp * dt;
        s.y += Math.sin(s.a) * s.sp * dt + 6 * s.age * dt;
        if (s.y > -2) s.y = -2, s.a = -Math.abs(s.a), s.sp *= 0.5;
      }
      lights.update(dt);
    },
    draw(p) {
      if (t < 0.07) p.circle(0, CY2, 5.5 * (1 - t / 0.07) + 1, WHITE);
      if (t < 0.16) {
        const k = 1 - t / 0.16, L5 = 26 * ease.outCubic(Math.min(1, t / 0.03 + 0.4)) * k;
        for (const [dx, dy, l] of [[1, 0, 1], [-1, 0, 1], [0, 1, 0.6], [0, -1, 0.6]])
          p.line(0, CY2, dx * L5 * l, CY2 + dy * L5 * l, (u) => u < 0.3 ? WHITE : u < 0.65 ? C[6] : C[5], (u) => (u < 0.5 ? 1 : (1 - u) * 2) * (0.5 + k));
        p.glow(0, CY2, 20 * k + 4, C[5], 0.6 * k);
      }
      const u1 = t / 0.32;
      if (u1 < 1) {
        const r = 3 + 23 * ease.outExpo(u1);
        p.ring(0, CY2, r, 1, u1 < 0.3 ? WHITE : C[6], 1.3 - u1 * 1.2);
        p.glowRing(0, CY2, r, 4, C[5], 0.4 * (1 - u1));
      }
      const u2 = (t - 0.04) / 0.5;
      if (u2 > 0 && u2 < 1) {
        const r = 2 + 16 * ease.outCubic(u2);
        p.ring(0, CY2, r, Math.max(1, 2.6 * (1 - u2)), C[5], 1 - u2);
      }
      for (const s of stars) {
        if (s.age > s.life) continue;
        const k = 1 - s.age / s.life, tw = 0.65 + 0.35 * Math.sin(s.age * 26 + s.ph);
        s.tr.forEach(([x, y], i) => i > 0 && p.dot(x, y, i < 2 ? C[5] : C[4], (1 - i / 4) * k * 1.4));
        if (k < 0.3 && Math.sin(s.age * 40 + s.ph) < 0) continue;
        glint(p, s.x, s.y, Math.round(s.size * tw * Math.min(1, k * 2.5)), s.c, 0.45 * k);
      }
      for (const m of motes2) {
        const a = t - m.d;
        if (a < 0 || a > m.life) continue;
        const k = 1 - a / m.life, x = m.x + Math.sin(a * 6 + m.w) * 1.5, y = m.y + m.vy * a;
        p.dot(x, y, k > 0.5 ? C[6] : C[5], k * 1.5);
        p.glow(x + 0.5, y + 0.5, 3, C[5], 0.3 * k);
      }
      lights.draw(p);
    }
  };
}

// vendor/pixelfx/src/fx/spawn/poof.js
var poof_exports = {};
__export(poof_exports, {
  create: () => create17,
  meta: () => meta24
});
var meta24 = {
  name: "Poof",
  desc: "A cartoon death poof: a white pop, a ring of soft round smoke balls bursting out between speed lines, little stars spinning off, and the cloud lifting and thinning away.",
  tags: ["spawn", "death", "despawn", "smoke", "poof", "cartoon", "one-shot"],
  size: [112, 92],
  origin: [56, 80],
  duration: 1.6,
  loop: false,
  fps: 30,
  bg: "ground",
  options: {
    palette: ["#2a2440", "#5e5878", "#9a94b4", "#cdc8e0", "#f2f0fa", "#ffffff"],
    stars: ["#ffd84a", "#fff3a6", "#ffffff"],
    seed: 21
  }
};
var CY3 = -17;
function create17(o) {
  const C = fit(o.palette, 6), S = fit(o.stars, 3), R = new Rng(o.seed), floor = () => 0;
  const ps = new Particles({ rng: R, ground: floor, sparks: [WHITE, S[1], S[0], C[2]] }), lights = new Lights();
  const balls = [], lines2 = [];
  const ring3 = 9;
  for (let i = 0; i < ring3; i++) {
    const a = i / ring3 * TAU + R.range(-0.2, 0.2), sp = R.range(95, 140), r = R.range(5, 7);
    balls.push({ x: Math.cos(a) * 3, y: CY3 + Math.sin(a) * 3, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.8 - 12, r0: r * 0.5, r1: r, life: R.range(0.7, 1.05), delay: R.range(0, 0.03) });
  }
  for (let i = 0; i < 5; i++) {
    const a = R.range(0, TAU), sp = R.range(20, 60);
    balls.push({ x: Math.cos(a) * 2, y: CY3 + Math.sin(a) * 2, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 16, r0: 4, r1: R.range(6.5, 8.5), life: R.range(0.85, 1.2), delay: R.range(0.02, 0.06) });
  }
  for (let i = 0; i < 7; i++) {
    const a = R.range(0, TAU), sp = R.range(170, 240), r = R.range(2.2, 3.6);
    balls.push({ x: Math.cos(a) * 4, y: CY3 + Math.sin(a) * 4, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.75 - 10, r0: r * 0.6, r1: r, life: R.range(0.32, 0.5), delay: R.range(0.01, 0.04) });
  }
  for (const b of balls) b.max = b.life;
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * TAU + R.range(-0.12, 0.12) + 0.13, sa = Math.sin(a);
    lines2.push({ a, r1: Math.min(R.range(24, 34), sa > 0.1 ? (-2 - CY3) / sa : 99), d: R.range(0, 0.04) });
  }
  for (let i = 0; i < 7; i++) {
    const a = R.range(-Math.PI, 0.3), sp = R.range(70, 125);
    ps.spawn(P.STAR, Math.cos(a) * 6, CY3 + Math.sin(a) * 6, Math.cos(a) * sp, Math.sin(a) * sp - 30, R.range(0.55, 0.95), R.pick([S[2], S[1], S[1], S[0]]), R.range(1.3, 2.4), R.range(0.02, 0.1));
  }
  for (let i = 0; i < 10; i++) {
    const a = R.range(0, TAU), sp = R.range(40, 110);
    ps.spawn(P.STAR, Math.cos(a) * 5, CY3 + Math.sin(a) * 5, Math.cos(a) * sp, Math.sin(a) * sp - 20, R.range(0.3, 0.6), R.pick([WHITE, S[1]]), 0.6, R.range(0, 0.08));
  }
  for (let i = 0; i < 6; i++) {
    const s = R.sign();
    ps.spawn(P.DUST, s * R.range(1, 6), -1, s * R.range(25, 70), -R.range(2, 10), R.range(0.4, 0.7), C[2], R.range(1.6, 3), R.range(0.02, 0.08));
  }
  lights.add(0, CY3, 46, C[4], 0.8, 0.4);
  lights.add(0, CY3, 22, WHITE, 0.8, 0.1);
  let t = 0;
  const radius = (b) => {
    const age = b.max - b.life, u = age / b.max;
    const grow = b.r0 + (b.r1 - b.r0) * ease.outBack(clamp(age / 0.22), 2), breathe = 1 + 0.06 * Math.sin(age * 14 + b.r1);
    return grow * breathe * (u < 0.62 ? 1 : 1 - ease.inBack(clamp((u - 0.62) / 0.38), 1.4));
  };
  const drawBall = (p, b, layer) => {
    const age = b.max - b.life, r = radius(b), a = Math.min(1, age * 20), lit = age < 0.12;
    if (r < 0.6) return;
    const hy = (b.y - CY3 + 6) / 14, lo = hy > 0.4, hi = hy < -0.3;
    if (layer === "shade") p.disc(b.x + r * 0.16, b.y + r * 0.2, r, lit ? C[3] : lo ? C[1] : C[2], 0.8 * a);
    else if (layer === "body") p.disc(b.x - r * 0.06, b.y - r * 0.08, r * 0.86, lit ? C[4] : lo ? C[2] : C[3], 0.88 * a);
    else if (!lo || lit) {
      p.disc(b.x - r * 0.28, b.y - r * 0.34, r * 0.42, lit || hi ? WHITE : C[4], 0.85 * a);
      if (age < 0.25) p.disc(b.x - r * 0.3, b.y - r * 0.38, r * 0.2, WHITE, 0.9 * a * (1 - age / 0.25));
    }
  };
  return {
    update(dt) {
      t += dt;
      for (let i = balls.length - 1; i >= 0; i--) {
        const b = balls[i];
        if (b.delay > 0) {
          b.delay -= dt;
          continue;
        }
        if ((b.life -= dt) <= 0) {
          if (b.r1 > 4) ps.spawn(P.STAR, b.x, b.y, 0, -8, 0.22, WHITE, 0.6);
          balls.splice(i, 1);
          continue;
        }
        b.vx -= b.vx * 7 * dt;
        b.vy -= b.vy * 7 * dt + 30 * dt;
        b.x += b.vx * dt;
        b.y = Math.min(b.y + b.vy * dt, -radius(b) * 0.7);
      }
      ps.update(dt);
      lights.update(dt);
    },
    drawBack(p) {
      const s = 1 - smooth(0.1, 0.9, t);
      if (s > 0) p.glow(0, -1, 26, C[4], 0.25 * s);
      ps.draw(p, "back");
    },
    draw(p) {
      const live = balls.filter((b) => b.delay <= 0);
      for (const layer of ["shade", "body", "cap"]) for (const b of live) drawBall(p, b, layer);
      if (t < 0.07) {
        const k = t / 0.07;
        p.circle(0, CY3, 9 + 3 * k, C[4]);
        p.circle(0, CY3, 7 + 3 * k, WHITE);
        flare(p, 0, CY3, 20 * (1 - k * 0.5), 1 - k, C);
      }
      const rk = (t - 0.03) / 0.2;
      if (rk > 0 && rk < 1) p.ring(0, CY3, 8 + 18 * ease.outCubic(rk), Math.max(1, 2.5 * (1 - rk)), rk < 0.3 ? WHITE : C[4], 1.1 - rk);
      for (const l of lines2) {
        const u = (t - l.d) / 0.2;
        if (u <= 0 || u >= 1) continue;
        const head3 = 8 + (l.r1 - 8) * ease.outExpo(clamp(u / 0.6)), tail = 8 + (l.r1 - 8) * ease.inCubic(u), ca = Math.cos(l.a), sa = Math.sin(l.a);
        p.line(ca * tail, CY3 + sa * tail, ca * head3, CY3 + sa * head3, (v) => v > 0.6 ? WHITE : C[4]);
        p.glowLine(ca * tail, CY3 + sa * tail, ca * head3, CY3 + sa * head3, 3, C[4], 0.25);
      }
      ps.draw(p, "front");
      lights.draw(p);
    }
  };
}

// vendor/pixelfx/src/fx/spawn/soul-rise.js
var soul_rise_exports = {};
__export(soul_rise_exports, {
  act: () => act7,
  actorAlpha: () => actorAlpha3,
  create: () => create18,
  meta: () => meta25
});

// vendor/pixelfx/src/fx/spawn/_lib.js
function bodyOf(actor, C) {
  const m = actor.mask, px = actor.pixels, list = [], cells = new Array(m.w * m.h).fill(null);
  const on = (mx, my) => mx >= 0 && my >= 0 && mx < m.w && my < m.h && !!m.data[my * m.w + mx];
  for (let my = 0; my < m.h; my++)
    for (let mx = 0; mx < m.w; mx++) {
      if (!on(mx, my)) continue;
      const own = px?.[my * m.w + mx];
      const c = own ? hex(own) : C[Math.max(1, Math.min(C.length - 2, Math.round((C.length - 2) * (0.85 - my / m.h * 0.5))))];
      const b = { x: actor.x + mx, y: actor.y + my, mx, my, c, edge: !on(mx - 1, my) || !on(mx + 1, my) || !on(mx, my - 1) || !on(mx, my + 1) };
      list.push(b);
      cells[my * m.w + mx] = b;
    }
  return { list, w: m.w, h: m.h, x: actor.x, y: actor.y, on, cell: (mx, my) => on(mx, my) ? cells[my * m.w + mx] : null };
}
function rimOf(body3) {
  const out = [];
  for (let my = -1; my <= body3.h; my++)
    for (let mx = -1; mx <= body3.w; mx++)
      if (!body3.on(mx, my) && (body3.on(mx - 1, my) || body3.on(mx + 1, my) || body3.on(mx, my - 1) || body3.on(mx, my + 1)))
        out.push({ x: body3.x + mx, y: body3.y + my, mx, my });
  return out;
}

// vendor/pixelfx/src/fx/spawn/soul-rise.js
var meta25 = {
  name: "Soul rise",
  desc: "The body's outline flares and dims, then a pale glowing copy of it lifts out, stretching as its legs melt into a rippling wisp, shedding motes until it thins into light.",
  tags: ["spawn", "death", "soul", "ghost", "spirit", "rise", "light", "one-shot"],
  size: [96, 140],
  origin: [48, 126],
  duration: 3.2,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  options: {
    palette: ["#101a33", "#1f3563", "#35609e", "#5c96d4", "#94c8f0", "#d2f0ff", "#ffffff"],
    height: 50,
    seed: 27
  }
};
var SLUMP = { crouch: 8, lean: 6, hy: 2, fx: 7, fy: -9, bx: 11, by: -9, ffx: 9, fbx: -8 };
var act7 = {
  onBody: true,
  follow: 0,
  poses: [
    [-0.2, READY],
    [0.3, { turn: 1, crouch: 2, hy: -1, fx: -10, fy: -24, bx: 11, by: -24, ffx: -3, fbx: 4 }],
    [0.7, { turn: 0.7, crouch: 4, lean: 3, hy: 1, fx: 2, fy: -14, bx: 8, by: -14, ffx: 4, fbx: -3 }],
    [1.1, SLUMP],
    [2.7, SLUMP],
    [3.2, { ...SLUMP, crouch: 7 }]
  ],
  dust: [{ t: 1.1, x: 0, n: 5 }]
};
var LEAVE = 0.35;
var TOP2 = 2.05;
var GONE2 = 2.55;
var SHADOW2 = hex("#0c0f1e");
function create18(o) {
  const C = fit(o.palette, 7), R = new Rng(o.seed), floor = () => 0;
  const body3 = bodyOf(o.actor, C), rim = rimOf(body3), W3 = body3.w, Hh = body3.h, waist = Math.round(Hh * 0.6);
  const tone2 = body3.list.map((b) => b.edge ? 6 : 3 + Math.min(2, Math.floor(luma(b.c) * 3.6)));
  const toneAt = new Int8Array(W3 * Hh).fill(-1);
  body3.list.forEach((b, i) => toneAt[b.my * W3 + b.mx] = tone2[i]);
  const ps = new Particles({ rng: R, ground: floor, sparks: [WHITE, C[5], C[4], C[3]] }), lights = new Lights();
  let t = 0, left = false;
  const lift = () => o.height * ease.inOutSine(clamp((t - LEAVE) / (TOP2 - LEAVE)));
  const stretch = () => 1 + 0.22 * ease.inOutSine(clamp((t - LEAVE) / (TOP2 - LEAVE)));
  const sway = (row) => Math.sin(t * 3 - row * 0.12) * 2.2 * smooth(LEAVE, LEAVE + 0.5, t);
  const melt = () => smooth(LEAVE + 0.1, LEAVE + 0.9, t);
  const thin = () => smooth(TOP2 - 0.25, GONE2, t);
  const ring3 = (p, near2) => {
    const k = (t - LEAVE) / 0.5;
    if (k > 0 && k < 1) band(p, 0, 0, 6 + 26 * ease.outCubic(k), 0.18, Math.max(1, 3 * (1 - k)), 1.15 - k, C, (g) => Math.sin(g) >= 0 === near2, k < 0.12);
  };
  return {
    update(dt) {
      t += dt;
      if (!left && t >= LEAVE) {
        left = true;
        lights.add(0, -20, 50, C[4], 0.85, 0.55);
        lights.add(0, -20, 24, WHITE, 0.8, 0.12);
        for (let i = 0; i < 10; i++) {
          const c = R.pick(rim);
          ps.spawn(P.STAR, c.x, c.y, R.range(-20, 20), -R.range(20, 60), R.range(0.4, 0.8), R.pick([WHITE, C[5]]), R.range(0.8, 1.8));
        }
      }
      if (t > LEAVE && t < GONE2) {
        const s = stretch(), y0 = body3.y * s - lift(), th = thin();
        for (let n = 0; n < (th > 0 ? 3 : 1); n++) {
          if (!R.chance(th > 0 ? 0.9 : 0.5)) continue;
          const c = R.pick(rim), row = c.my;
          if (row / Hh < 1 - th * 1.1 - 0.05 && th > 0) continue;
          const x = c.x * (1 - 0.12 * (s - 1) * 4) + sway(row), y = y0 + c.my * s;
          const life = Math.min(R.range(0.5, 1.1), meta25.duration - 0.1 - t, (y + 120) / 60);
          if (life > 0.1) ps.spawn(R.chance(0.7) ? P.MOTE : P.STAR, x, y, R.range(-12, 12), -R.range(25, 60), life, R.pick([WHITE, C[5], C[5], C[4]]), R.range(0.5, 1));
        }
      }
      ps.update(dt);
      lights.update(dt);
    },
    drawBack(p) {
      const k = smooth(0, LEAVE, t) * (1 - smooth(LEAVE + 0.4, TOP2, t));
      if (k > 0) p.glow(0, -1, 26, C[4], 0.3 * k);
      ring3(p, false);
    },
    draw(p) {
      if (t < LEAVE + 0.3) {
        const k = t < LEAVE ? t / LEAVE : 1 - (t - LEAVE) / 0.3;
        for (const c of rim) if (rand(c.mx, c.my, Math.floor(t * 30)) < 0.25 + 0.7 * k) p.px(c.x, c.y, k > 0.7 ? WHITE : C[5]);
        p.glow(0, -19, 26, C[4], 0.45 * k);
      }
      const dim = smooth(LEAVE, LEAVE + 0.6, t) * (1 - smooth(GONE2, meta25.duration - 0.1, t));
      if (dim > 0) for (const b of body3.list) p.blend(b.x, b.y, SHADOW2, 0.45 * dim);
      ring3(p, true);
      if (t < LEAVE || t > GONE2 + 0.1) {
        ps.draw(p);
        lights.draw(p);
        return;
      }
      const s = stretch(), L5 = lift(), m = melt(), th = thin(), top = body3.y * s - L5, sx = 1 - 0.12 * (s - 1) * 4;
      const tail = Math.round(10 * m), y1 = top + (Hh + tail) * s, fadeIn = clamp((t - LEAVE) / 0.15);
      for (let y = Math.floor(top); y <= Math.ceil(y1); y++) {
        const my = Math.floor((y + 0.5 - top) / s);
        if (my < 0) continue;
        const k = my >= waist ? (my - waist + 1) / (Hh - waist + tail) : 0, narrow = 1 - k * m * 0.95;
        if (narrow <= 0.05) continue;
        const cx = sway(my) + Math.sin(my * 0.7 - t * 8) * 2 * k * m, a = (my >= waist ? 1 - k * 0.45 : 1) * fadeIn;
        for (let x = Math.floor(cx - W3 / 2 - 4); x <= Math.ceil(cx + W3 / 2 + 4); x++) {
          const mx = Math.floor((x + 0.5 - cx) / (sx * narrow) - body3.x);
          if (th > 0 && my / (Hh + tail) > 1 - th * 1.25 + 0.25 * rand(mx, my, 5) - 0.1) continue;
          let ti;
          if (my < Hh) {
            if (mx < 0 || mx >= W3) continue;
            ti = toneAt[my * W3 + mx];
            if (ti < 0) continue;
          } else {
            const w = (1 - (my - Hh) / Math.max(1, tail)) * 3.2 * m, d = Math.abs(x + 0.5 - cx);
            if (d > w) continue;
            ti = d > w - 1 ? 5 : 4;
          }
          if (t < LEAVE + 0.07) p.px(x, y, ti >= 6 ? C[5] : WHITE);
          else if (ti >= 5) p.dot(x, y, ti >= 6 ? WHITE : C[5], Math.min(1, a * 1.3));
          else p.blend(x, y, C[ti], a * 0.7);
        }
      }
      const cy = top + Hh * s * 0.45;
      p.glow(sway(10), cy, 30, C[4], 0.42 * fadeIn * (1 - th));
      p.glow(sway(10), cy - 6, 14, C[5], 0.3 * fadeIn * (1 - th));
      ps.draw(p);
      lights.draw(p);
    }
  };
}
var actorAlpha3 = () => 1;

// vendor/pixelfx/src/fx/ui/damage-number.js
var damage_number_exports = {};
__export(damage_number_exports, {
  create: () => create19,
  meta: () => meta26
});

// vendor/pixelfx/src/fx/ui/_lib.js
function spell(str, font = "big") {
  const F = FONTS[font], letters = [];
  let x = 0;
  for (const ch of String(str)) {
    const g = F.glyphs[ch] ?? F.glyphs[ch.toUpperCase()] ?? null;
    const w = g ? g.w : F.space;
    letters.push({ ch, g, x, w, h: F.h });
    x += w + F.gap;
  }
  return { letters, w: Math.max(0, x - F.gap), h: F.h };
}
var ids = new Int16Array(4096);
var edges = new Uint8Array(4096);
function drawWord(p, items, st) {
  if (!items.length) return;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const it of items) {
    const h = it.g.rows.length * it.sy, w = it.g.w * it.sx, sl = Math.abs(it.slant ?? 0) * it.g.rows.length;
    x0 = Math.min(x0, it.x - sl);
    x1 = Math.max(x1, it.x + w + sl);
    y0 = Math.min(y0, it.y);
    y1 = Math.max(y1, it.y + h);
  }
  const ow = st.ow ?? 1;
  x0 = Math.floor(x0) - 1 - ow;
  y0 = Math.floor(y0) - 1 - ow;
  x1 = Math.ceil(x1) + 2 + ow;
  y1 = Math.ceil(y1) + 3 + ow;
  const W3 = x1 - x0, H4 = y1 - y0;
  if (W3 * H4 > ids.length) ids = new Int16Array(W3 * H4 * 2), edges = new Uint8Array(W3 * H4 * 2);
  ids.fill(0, 0, W3 * H4);
  items.forEach((it, k) => {
    const g = it.g, gh = g.rows.length, h = gh * it.sy, bot = it.y + h, sl = it.slant ?? 0;
    for (let py = Math.floor(it.y); py < Math.ceil(bot); py++) {
      const gy = Math.floor((py + 0.5 - it.y) / it.sy);
      if (gy < 0 || gy >= gh) continue;
      const shift3 = Math.round((bot - py - 0.5) / it.sy * sl);
      const ry = py + 0.5 - it.y - gy * it.sy, row = g.rows[gy];
      for (let px = Math.floor(it.x + shift3) - 1; px <= Math.ceil(it.x + shift3 + g.w * it.sx); px++) {
        const fx = px + 0.5 - it.x - shift3, gx = Math.floor(fx / it.sx);
        if (gx < 0 || gx >= g.w || !row[gx]) continue;
        const i = (py - y0) * W3 + (px - x0);
        if (i < 0 || i >= W3 * H4) continue;
        ids[i] = k + 1;
        const rx = fx - gx * it.sx, up = gy > 0 ? g.rows[gy - 1] : null, dn = gy < gh - 1 ? g.rows[gy + 1] : null;
        const open = (r) => !r || !r[gx] && !r[gx - 1] && !r[gx + 1];
        edges[i] = (ry < 1 && open(up) ? 1 : 0) | (ry >= it.sy - 1 && open(dn) ? 2 : 0) | (rx < 1 && !(gx > 0 && row[gx - 1]) ? 4 : 0);
      }
    }
  });
  const at3 = (x, y) => x < x0 || y < y0 || x >= x1 || y >= y1 ? 0 : ids[(y - y0) * W3 + (x - x0)];
  const F = st.fill, nF = F.length, shine = st.shine, glint2 = st.glint ?? WHITE, sy0 = st.shineY ?? y0;
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++) {
      const id = at3(x, y);
      if (id) {
        const it = items[id - 1], v = (y + 0.5 - it.y) / (it.g.rows.length * it.sy);
        let i = Math.min(nF - 1, Math.max(0, Math.floor((1 - v) * nF)));
        let c = F[i];
        const e = edges[(y - y0) * W3 + (x - x0)];
        if (e & 1) c = st.edge ?? F[nF - 1];
        else if (e & 2) c = st.under ?? F[0];
        else if (e & 4 && i < nF - 1) c = F[i + 1];
        if (shine !== void 0 && shine !== null) {
          const d = Math.abs(x + 0.5 - (y + 0.5 - sy0) * 0.6 - shine);
          if (d < 1.1) c = WHITE;
          else if (d < 2.4) c = glint2;
        }
        if (it.flash > 0.6 || it.flash > 0.25 && v < 0.5) c = WHITE;
        p.dot(x, y, c, it.a ?? 1);
        continue;
      }
      let n = 0;
      for (let dy = -ow; dy <= ow && !n; dy++) for (let dx = -ow; dx <= ow && !n; dx++) if (ow < 2 || Math.abs(dx) + Math.abs(dy) < 4) n = at3(x + dx, y + dy);
      if (n) {
        p.dot(x, y, st.outline, items[n - 1].a ?? 1);
        continue;
      }
      const s = at3(x - ow, y - 1 - ow) || at3(x + 1 - ow, y - 1 - ow) || at3(x - ow, y - ow);
      if (s && st.shadow) p.dot(x, y, st.shadow, (items[s - 1].a ?? 1) * 0.9);
    }
}
function tintActor(p, A2, k, ramp3) {
  if (!A2 || k <= 0.12) return;
  const m = A2.mask, pix = A2.pixels, cut2 = k > 0.6 ? 0 : k > 0.3 ? 0.22 : 0.5;
  for (let j = 0; j < m.h; j++)
    for (let i = 0; i < m.w; i++) {
      const q = j * m.w + i;
      if (!m.data[q]) continue;
      const l = pix ? luma(pix[q]) : 0.6;
      if (l < cut2) continue;
      p.px(A2.x + i, A2.y + j, l > 0.5 ? k > 0.8 ? WHITE : ramp3[2] : l > 0.22 ? ramp3[1] : ramp3[0]);
    }
}
function lightActor(p, A2, c, k, rim = 0, t = 0) {
  if (!A2 || k <= 0.01 && rim <= 0.01) return;
  const m = A2.mask, pix = A2.pixels, has = (i, j) => i >= 0 && j >= 0 && i < m.w && j < m.h && m.data[j * m.w + i];
  for (let j = 0; j < m.h; j++)
    for (let i = 0; i < m.w; i++) {
      if (!m.data[j * m.w + i]) continue;
      if (k > 0.01) p.light(A2.x + i, A2.y + j, c, k * (1.1 - 0.5 * j / m.h));
      if (rim <= 0.01 || !has(i - 1, j) || !has(i + 1, j) || !has(i, j - 1)) continue;
      if (has(i - 2, j) && has(i + 2, j) && has(i, j - 2)) continue;
      const f = rim * (0.75 + 0.35 * noise(j * 0.6 - t * 8, i * 3));
      if (f > 0.25) p.px(A2.x + i, A2.y + j, mix(pix ? pix[j * m.w + i] || c : c, c, Math.min(0.85, f)));
    }
}
function haloActor(p, A2, c, k, t = 0) {
  if (!A2 || k <= 0.02) return;
  p.outline(A2.mask, A2.x, A2.y, c, (mx, my) => k * (0.75 + 0.45 * noise(my * 0.45 - t * 7, mx * 3)));
}

// vendor/pixelfx/src/fx/ui/damage-number.js
var meta26 = {
  name: "Damage number",
  desc: "A red -27 punches out of a hit spark, white for a frame, arcs up, lands with a squash and a little hop, then fades as it lifts away.",
  tags: ["ui", "damage", "number", "combat", "text", "hit", "one-shot"],
  size: [76, 68],
  origin: [30, 52],
  duration: 1.05,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { palette: ["#1a0508", "#4a0b12", "#8c1420", "#d42a2e", "#ff5a4a", "#ff9a86", "#ffd8cc", "#ffffff"], text: "-27", seed: 2 }
};
var LAND = -8;
var FADE2 = 0.84;
function create19(o) {
  const C = fit(o.palette, 8), R = new Rng(o.seed), word = spell(o.text);
  const ps = new Particles({ rng: R, sparks: [C[7], C[6], C[4], C[2]] }), lights = new Lights();
  const n = { x: 0, y: LAND, vx: 34, vy: -175, sq: 0, hops: 0 };
  const spikes = Array.from({ length: 9 }, (_, i) => [i / 9 * TAU + R.range(-0.2, 0.2), R.range(8, 14)]);
  let t = 0, hit = false;
  return {
    update(dt) {
      t += dt;
      if (!hit) {
        hit = true;
        lights.add(0, -4, 30, C[5], 0.7, 0.25);
        lights.add(0, -4, 14, WHITE, 0.6, 0.08);
        for (let i = 0; i < 9; i++) {
          const an = R.range(-Math.PI * 0.95, -0.05) + (i % 2 ? Math.PI * 0.08 : 0), sp = R.range(90, 200);
          ps.spawn(P.SPARK, 0, -4, Math.cos(an) * sp, Math.sin(an) * sp, R.range(0.1, 0.25));
        }
      }
      if (n.hops < 2) {
        n.vy += 900 * dt;
        n.vx -= n.vx * 2 * dt;
        n.x += n.vx * dt;
        n.y += n.vy * dt;
        if (n.y >= LAND && n.vy > 0) {
          n.y = LAND;
          n.sq = 1;
          n.hops++;
          n.vy = n.hops < 2 ? -n.vy * 0.36 : 0;
          if (n.hops === 1) for (const s of [-1, 1]) ps.spawn(P.STAR, n.x + s * 14, LAND + R.range(-2, 1), s * R.range(15, 35), -R.range(5, 20), R.range(0.2, 0.35), C[6], R.range(0.5, 1.2));
        }
      }
      n.sq = Math.max(0, n.sq - dt / 0.09);
      ps.update(dt);
      lights.update(dt);
    },
    draw(p) {
      if (t < 0.07) {
        const big = t < 0.035;
        spikes.forEach(([an, L5], i) => {
          const l = L5 * (big ? 1 : 1.3), ca = Math.cos(an), sa = Math.sin(an);
          if (big) {
            p.line(-sa, -4 + ca, ca * l * 0.7 - sa, -4 + sa * l * 0.7 + ca, C[4]);
            p.line(sa, -4 - ca, ca * l * 0.7 + sa, -4 + sa * l * 0.7 - ca, C[4]);
          }
          p.line(ca * (big ? 0 : l * 0.45), -4 + sa * (big ? 0 : l * 0.45), ca * l, -4 + sa * l, big ? WHITE : i % 2 ? C[6] : C[5]);
        });
        if (big) p.circle(0, -4, 3.2, WHITE);
      } else if (t < 0.16) sparkle(p, 0, -4, 5 * (1 - (t - 0.07) / 0.09), WHITE, C[5], 0.6);
      const rk = t / 0.22;
      if (rk < 1) p.ring(0, -4, 3 + 10 * ease.outCubic(rk), Math.max(1, 2 * (1 - rk)), rk < 0.4 ? WHITE : C[5], 1.2 - rk);
      ps.draw(p);
      const out = seg(t, FADE2, meta26.duration - 0.04);
      if (out < 1) {
        let s = 2 + 1.4 * Math.exp(-t * 22) * Math.cos(t * 30), sx = s, sy = s;
        if (n.sq > 0) sx = s * (1 + 0.18 * n.sq), sy = s * (1 - 0.2 * n.sq);
        else if (n.hops < 2 && Math.abs(n.vy) > 120) sx = s * 0.92, sy = s * 1.1;
        const W3 = word.w * sx, H4 = 7 * sy, x0 = n.x - W3 / 2, y0 = n.y - H4 - 6 * ease.inQuad(out);
        const flash = t < 0.035 ? 1 : t < 0.07 ? 0.4 : 0;
        const items = word.letters.filter((L5) => L5.g).map((L5) => ({ g: L5.g, x: x0 + L5.x * sx, y: y0, sx, sy, flash, a: 1 - out }));
        drawWord(p, items, { fill: [C[3], C[3], C[4], C[5]], edge: C[6], under: C[2], outline: C[0], shadow: scale(C[0], 0.5) });
        p.glow(n.x, y0 + H4 / 2, 18, C[4], 0.3 * (1 - out) + (t < 0.1 ? 0.4 * (1 - t / 0.1) : 0));
      }
      lights.draw(p);
    }
  };
}

// vendor/pixelfx/src/fx/status/stunned.js
var stunned_exports = {};
__export(stunned_exports, {
  act: () => act8,
  draw: () => draw8,
  drawBack: () => drawBack6,
  meta: () => meta27
});

// vendor/pixelfx/src/fx/status/_lib.js
var SHAPES2 = /* @__PURE__ */ new WeakMap();
function shape(a) {
  const m = a.mask;
  let s = SHAPES2.get(m);
  if (s) return s;
  const { w, h, data } = m, on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && data[y * w + x] > 0;
  const body3 = [], up = [], side = [], outline = [], top = [], rows = [];
  for (let x = 0; x < w; x++) {
    let y = 0;
    while (y < h && !on(x, y)) y++;
    top.push(y < h ? y : -1);
  }
  for (let y = 0; y < h; y++) {
    let l = -1, r = -1;
    for (let x = 0; x < w; x++) {
      if (!on(x, y)) continue;
      if (l < 0) l = x;
      r = x;
      body3.push([x, y]);
      if (!on(x, y - 1)) up.push([x, y]);
      if (!on(x - 1, y)) side.push([x, y, -1]);
      if (!on(x + 1, y)) side.push([x, y, 1]);
    }
    rows.push([l, r]);
  }
  for (let y = -1; y <= h; y++)
    for (let x = -1; x <= w; x++) {
      if (on(x, y)) continue;
      let nx = 0, ny = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (on(x + dx, y + dy)) nx -= dx, ny -= dy;
      if (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1)) {
        const l = Math.hypot(nx, ny) || 1;
        outline.push([x, y, nx / l, ny / l]);
      }
    }
  s = { w, h, on, body: body3, up, side, outline, top, rows };
  SHAPES2.set(m, s);
  return s;
}
var colorAt = (a, x, y) => a.pixels ? a.pixels[y * a.mask.w + x] : a.mask.data[y * a.mask.w + x] ? 4285229931 : 0;
var travel = (v, g, d, a) => d > 0 ? g / d * a + (v - g / d) * (1 - Math.exp(-d * a)) / d : v * a + 0.5 * g * a * a;
function ember2(p, x, y, u, E, ph, k = 1) {
  const left = 1 - u;
  if (left < 0.22 && Math.sin(ph * 40) < 0) return;
  const c = left > 0.5 ? Math.sin(ph * 22) > -0.2 ? E[0] : E[1] : left > 0.22 ? E[1] : E[2];
  p.px(x, y, c);
  p.glow(x, y, 3, c, 0.32 * left * k);
}
function bitmap(rows, k = 1, flip = false) {
  const h = rows.length, w = rows[0].length, ox = Math.floor(w * k / 2), oy = Math.floor(h * k / 2);
  return (dx, dy) => {
    let bx = Math.floor((dx + ox) / k);
    const by = Math.floor((dy + oy) / k);
    if (bx < 0 || by < 0 || bx >= w || by >= h) return "";
    if (flip) bx = w - 1 - bx;
    const c = rows[by][bx];
    return c === "." ? "" : c;
  };
}
function icon(p, x, y, ext, inside, R, a = 1, paint = null) {
  const X = Math.round(x), Y2 = Math.round(y), at3 = (dx, dy) => !!inside(dx, dy);
  for (let dy = -ext - 1; dy <= ext + 1; dy++)
    for (let dx = -ext - 1; dx <= ext + 1; dx++) {
      const ch = inside(dx, dy);
      let c;
      if (ch) {
        if (paint && paint[ch] !== void 0) c = paint[ch];
        else {
          const top = !at3(dx, dy - 1), left = !at3(dx - 1, dy), bottom = !at3(dx, dy + 1), right = !at3(dx + 1, dy);
          c = top || left ? R[3] : bottom || right ? R[1] : R[2];
        }
      } else if (R[0] && (at3(dx - 1, dy) || at3(dx + 1, dy) || at3(dx, dy - 1) || at3(dx, dy + 1))) c = R[0];
      else continue;
      p.dot(X + dx, Y2 + dy, c, a);
    }
}
var shaped = (f, s, ang = 0) => {
  const c = Math.cos(ang), n = Math.sin(ang);
  return (dx, dy) => {
    const x = dx + 0.5, y = dy + 0.5;
    return f((x * c + y * n) / s, (-x * n + y * c) / s) ? "#" : "";
  };
};
function starShape(r0 = 0.45) {
  return (u, v) => {
    const a = Math.atan2(v, u) + Math.PI / 2, d = Math.hypot(u, v), seg2 = 2 * Math.PI / 5;
    const k = 1 - Math.abs((a % seg2 + seg2) % seg2 - seg2 / 2) / (seg2 / 2);
    return d <= 1 - (1 - r0) * Math.pow(k, 0.8);
  };
}
var EYES = /* @__PURE__ */ new WeakMap();
function eyes(a) {
  let list = EYES.get(a.mask);
  if (list) return list;
  if (a.eyes) {
    list = a.eyes.map(([x, y]) => ({ x0: x, x1: x, y0: y, y1: y + 1, px: [[x, y], [x, y + 1]], skin: colorAt(a, x, y) }));
    EYES.set(a.mask, list);
    return list;
  }
  const S = shape(a), W3 = S.w, col = (x, y) => S.on(x, y) ? colorAt(a, x, y) : 0;
  const dark = (x, y) => S.on(x, y) && y < S.h * 0.4 && luma(col(x, y)) < 0.15 && S.on(x - 1, y) && S.on(x + 1, y) && S.on(x, y - 1) && S.on(x, y + 1);
  const seen = /* @__PURE__ */ new Set();
  list = [];
  for (const [x0, y0] of S.body) {
    if (seen.has(y0 * W3 + x0) || !dark(x0, y0)) continue;
    const px = [], q = [[x0, y0]];
    seen.add(y0 * W3 + x0);
    while (q.length) {
      const [x, y] = q.pop();
      px.push([x, y]);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy, k = ny * W3 + nx;
        if (seen.has(k) || !(dark(nx, ny) || S.on(nx, ny) && luma(col(nx, ny)) > 0.95)) continue;
        seen.add(k);
        q.push([nx, ny]);
      }
    }
    if (px.length < 2 || px.length > 14) continue;
    const xs = px.map((p) => p[0]), ys = px.map((p) => p[1]), counts = /* @__PURE__ */ new Map();
    const e = { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys), px };
    for (const [x, y] of px)
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0]]) {
        const c = col(x + dx, y + dy), l = luma(c);
        if (c && l > 0.5 && l < 0.95 && !px.some((p) => p[0] === x + dx && p[1] === y + dy)) counts.set(c, (counts.get(c) ?? 0) + 1);
      }
    e.skin = [...counts].sort((p, q2) => q2[1] - p[1])[0]?.[0];
    if (e.skin && e.x1 - e.x0 <= 4 && e.y1 - e.y0 <= 5) list.push(e);
  }
  list.sort((p, q) => p.x0 - q.x0);
  if (list.length > 2) list = [];
  EYES.set(a.mask, list);
  return list;
}

// vendor/pixelfx/src/fx/status/stunned.js
var meta27 = {
  name: "Stunned",
  desc: "Seeing stars: three spinning stars and two little birds circle the head on a tilted ring, ducking behind it and sweeping round in front, trailing glitter.",
  tags: ["status", "stun", "dizzy", "daze", "stars", "birds", "debuff", "loop"],
  size: [60, 64],
  origin: [30, 56],
  duration: 2,
  loop: true,
  fps: 30,
  bg: "ground",
  actor: 2,
  options: {
    palette: ["#3a1e0c", "#8a4a12", "#d88a1c", "#f5c030", "#ffe36e", "#fff6c8", "#ffffff"],
    birds: ["#1a1422", "#6a7fae", "#b8c8e8", "#f4f8ff"],
    beak: "#ffae35",
    seed: 2
  }
};
var DAZE = { turn: 1, fx: -7, fy: -15, bx: 8, by: -15, ffx: -3, fbx: 4 };
var act8 = {
  onBody: true,
  poses: [
    [0, { ...DAZE, x: -1, lean: -3, hx: -1 }],
    [0.5, { ...DAZE, x: 0, lean: 0, crouch: 2, hy: 1, ffx: -2 }],
    [1, { ...DAZE, x: 1, lean: 3, hx: 1 }],
    [1.5, { ...DAZE, x: 0, lean: 0, crouch: 2, hy: 1, fbx: 3 }],
    [2, { ...DAZE, x: -1, lean: -3, hx: -1 }]
  ]
};
var D2 = meta27.duration;
var TURNS = 2;
var N4 = 5;
var STAR7 = ["...#...", "..###..", "#######", ".#####.", "..###..", ".##.##.", ".#...#."];
var BIRD = [true, false].map((up) => (dx, dy) => {
  const x = dx + 0.5, y = dy + 0.5;
  if (dx === 3 && dy === -2) return "e";
  if ((dx === 5 || dx === 4) && dy === -1) return dx === 5 ? "b" : "#";
  const wing = up ? [[-1, -1], [-1, -2], [-2, -2], [-2, -3], [-3, -3], [-3, -4]] : [[-1, 1], [-1, 2], [-2, 2], [-2, 3], [0, 1]];
  if (wing.some(([a, b]) => a === dx && b === dy)) return "w";
  if ((x / 3.3) ** 2 + ((y - 0.6) / 1.9) ** 2 <= 1 || (x - 2.8) ** 2 + (y + 1.2) ** 2 <= 1.7 ** 2) return "#";
  if (dx === -4 && (dy === -1 || dy === 0) || dx === -5 && dy === -1) return "#";
  return "";
});
var STAR = shaped.bind(null, starShape(0.44));
function ring(t, a) {
  const cy = a.y + 2, rx = a.w * 0.62, ry = 4.5;
  return Array.from({ length: N4 }, (_, i) => {
    const th = TAU * (TURNS * t / D2 + i / N4), s = Math.sin(th);
    return { i, th, x: Math.cos(th) * rx, y: cy + s * ry, near: s >= 0, depth: 0.5 + 0.5 * s, bird: i % 2 === 1, rx, ry, cy };
  });
}
function draw1(p, t, o, layer) {
  const C = fit(o.palette, 7), Bd = fit(o.birds, 4), a = o.actor, far2 = layer === "back";
  const dim = (c) => far2 ? mix(c, Bd[0], 0.3) : c;
  for (const it of ring(t, a)) {
    if (it.near === far2) continue;
    if (!it.bird)
      for (let k = 1; k <= 12; k++) {
        const th = it.th - k * 0.085, x = Math.cos(th) * it.rx, y = it.cy - 1 + Math.sin(th) * it.ry;
        if (Math.sin(th) >= 0 === far2 || rand(it.i, k, Math.floor((t / D2 * TURNS + k * 0.37) * 9)) < 0.25) continue;
        p.dot(x, y, dim(k < 4 ? C[6] : k < 8 ? C[5] : C[4]), 1.1 - k / 13);
        if (k < 6) p.light(x, y, C[4], 0.3 * (1 - k / 6));
      }
    if (it.bird) {
      const up = Math.floor(t * 8 + it.i * 0.5) % 2 === 0, bob = Math.sin(t / D2 * TAU * 4 + it.i) * 0.7, flip = it.near;
      const f = BIRD[up ? 0 : 1], ins = flip ? (dx, dy) => f(-dx, dy) : f;
      icon(p, it.x, it.y - 3 + bob, 7, ins, [Bd[0], dim(Bd[1]), dim(Bd[2]), dim(Bd[3])], 1, { e: Bd[0], b: dim(hex(o.beak)), w: dim(Bd[1]) });
    } else {
      const spin = t / D2 * TAU * 3 + it.i, R = [C[0], dim(C[3]), dim(C[4]), dim(C[5])];
      if (it.depth > 0.55) icon(p, it.x, it.y - 1, 7, STAR(4 + 0.8 * it.depth, spin), R);
      else icon(p, it.x, it.y - 1, 5, bitmap(STAR7), R);
      p.px(it.x, it.y - 1, far2 ? C[5] : C[6]);
      p.glow(it.x, it.y - 1, 11, C[4], 0.24 + 0.3 * it.depth);
      p.glow(it.x, it.y - 1, 4, C[6], 0.3 * it.depth);
      const fr = Math.exp(-((Math.atan2(Math.sin(it.th - Math.PI / 2), Math.cos(it.th - Math.PI / 2)) / 0.32) ** 2));
      if (!far2 && fr > 0.08) flare(p, it.x, it.y - 1, 9 * fr, fr, [C[3], C[4], C[5], C[6]]);
    }
  }
}
function drawBack6(p, t, o) {
  draw1(p, t, o, "back");
}
function draw8(p, t, o) {
  const C = fit(o.palette, 7), a = o.actor;
  draw1(p, t, o, "front");
  cycle(t, D2, 14, o.seed + 3, (r) => r.range(0.25, 0.5), (age, life, r) => {
    const th = r.range(0, TAU), u = age / life, x = Math.cos(th) * a.w * r.range(0.45, 0.95), y = a.y + 1 + Math.sin(th) * 7 - r.range(0, 9);
    const arm2 = Math.round(r.range(1, 2.6) * Math.sin(Math.PI * u));
    if (arm2 < 1) p.dot(x, y, C[6], Math.sin(Math.PI * u) * 1.4);
    sparkle(p, x, y, arm2, C[5], C[4], 0.35 * Math.sin(Math.PI * u));
  });
  p.glow(0, a.y + 1, 26, C[4], 0.13);
}

// vendor/pixelfx/src/fx/shadow/shadow-flames.js
var shadow_flames_exports = {};
__export(shadow_flames_exports, {
  draw: () => draw9,
  drawBack: () => drawBack7,
  meta: () => meta28
});

// vendor/pixelfx/src/fx/shadow/_lib.js
var VOID = ["#06040b", "#150c26", "#2a1150", "#461a84", "#6f2cc0", "#9d5cec", "#cfa6ff", "#f6eaff"];
function unlight(p, x0, y0, x1, y1, dark, keep2 = 0) {
  const L5 = p.L, w = p.w, ox = p.ox, oy = p.oy;
  p.each(x0, y0, x1, y1, (x, y, sx, sy) => {
    if (!dark(x, y)) return;
    const i = (sy - oy) * w + (sx - ox), d = L5[i];
    if (!d) return;
    if (keep2 <= 0) L5[i] = 0;
    else L5[i] = 255 << 24 | (d >>> 16 & 255) * keep2 << 16 | (d >>> 8 & 255) * keep2 << 8 | (d & 255) * keep2;
  });
}
function annulus(x, y, r0, r1, fn) {
  const r02 = r0 > 0 ? r0 * r0 : -1, r12 = r1 * r1;
  for (let py = Math.floor(y - r1); py <= Math.ceil(y + r1); py++) {
    const cy = py + 0.5, dy = cy - y, dy2 = dy * dy;
    if (dy2 >= r12) continue;
    const xo = Math.sqrt(r12 - dy2), xi = dy2 < r02 ? Math.sqrt(r02 - dy2) : 0;
    for (let px = Math.floor(x - xo), x1 = Math.ceil(x + xo); px <= x1; px++) {
      const cx = px + 0.5, dx = cx - x;
      if (xi > 0 && dx > -xi && dx < xi) {
        px = Math.max(px, Math.floor(x + xi) - 1);
        continue;
      }
      const d2 = dx * dx + dy2;
      if (d2 < r12 && d2 >= r02) fn(cx, cy, Math.sqrt(d2));
    }
  }
}
function ringFast(p, x, y, r, w, c, a = 1) {
  if (r <= 0) return;
  const r0 = Math.max(0, r - w), fc = typeof c === "function", fa = typeof a === "function";
  annulus(x, y, r0, r, (cx, cy, d) => {
    const v = (d - r0) / (r - r0 || 1), ang = fc || fa ? Math.atan2(cy - y, cx - x) : 0;
    p.dot(cx, cy, fc ? c(v, ang) : c, fa ? a(v, ang) : a);
  });
}
function ringLight(p, x, y, R, w, c, k, keep2 = null) {
  if (w < 1 || k <= 4e-3) return;
  const col = hex(c);
  annulus(x, y, Math.max(0, R - w), R + w, (cx, cy, d) => {
    if (keep2 && !keep2(cx, cy)) return;
    const f = 1 - Math.abs(d - R) / w;
    p.light(cx, cy, col, f * f * k);
  });
}
function halo(p, x, y, r0, r1, c, k) {
  if (r1 <= r0 || k <= 4e-3) return;
  const col = hex(c), w = r1 - r0;
  annulus(x, y, Math.max(0, r0), r1, (cx, cy, d) => {
    const f = 1 - (d - r0) / w;
    p.light(cx, cy, col, f * f * k);
  });
}
function blackStar(cy, L5, rot, short = 0.46, q = 0.32) {
  const R04 = Math.ceil(L5) + 2, n = R04 * 2 + 1, data = new Uint8Array(n * n);
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const x = i - R04 + 0.5, y = cy + j - R04 + 0.5;
      if (inStar(x, y, 0, cy, L5, rot, q) || inStar(x, y, 0, cy, L5 * short, rot + Math.PI / 4, q)) data[j * n + i] = 1;
    }
  for (let a = 0; a < 4; a++)
    for (let d = 0, ca = Math.cos(rot + a * Math.PI / 2), sa = Math.sin(rot + a * Math.PI / 2); d < L5 - 1; d += 0.5) {
      const i = Math.floor(ca * d) + R04, j = Math.floor(sa * d) + R04;
      data[j * n + i] = 1;
    }
  const at3 = (x, y) => {
    const i = Math.floor(x) + R04, j = Math.floor(y - cy) + R04;
    return i >= 0 && j >= 0 && i < n && j < n && data[j * n + i] === 1;
  };
  return {
    R0: R04,
    at: at3,
    /** take the light off its black cells (call last, like unlight) */
    unlight(p) {
      const Lb = p.L, w = p.w, h = p.h, ox = p.ox, oy = p.oy;
      for (let j = 0; j < n; j++)
        for (let i = 0; i < n; i++) {
          if (!data[j * n + i]) continue;
          const x = i - R04 + 0.5, y = cy + j - R04 + 0.5, sx = p.cellX(x, y) - ox, sy = p.cellY(x, y) - oy;
          if (sx >= 0 && sy >= 0 && sx < w && sy < h) Lb[sy * w + sx] = 0;
        }
    },
    draw(p, c, rim, skip) {
      for (let j = 0; j < n; j++)
        for (let i = 0; i < n; i++) {
          const x = i - R04 + 0.5, y = cy + j - R04 + 0.5;
          if (data[j * n + i]) p.px(x, y, c);
          else if (rim && !skip(x, y) && (at3(x - 1, y) || at3(x + 1, y) || at3(x, y - 1) || at3(x, y + 1))) p.px(x, y, rim);
        }
    }
  };
}
function inStar(x, y, cx, cy, L5, rot, q = 0.42) {
  if (L5 <= 0) return false;
  const c = Math.cos(rot), s = Math.sin(rot), dx = x - cx, dy = y - cy;
  const u = Math.abs(dx * c + dy * s) / L5, v = Math.abs(-dx * s + dy * c) / L5;
  return u < 1 && v < 1 && Math.min(u, v) <= Math.pow(0.5, 1 / q) && Math.pow(u, q) + Math.pow(v, q) <= 1;
}
function attract(list, x, y, G3, reach, swirl, r0, dt, w = () => 1, vmax = Infinity) {
  let eaten = 0;
  for (let i = list.length - 1; i >= 0; i--) {
    const q = list[i], wt = w(q);
    if (!wt || q.delay > 0) continue;
    const dx = x - q.x, dy = y - q.y, d2 = dx * dx + dy * dy;
    if (d2 > reach * reach) continue;
    const d = Math.sqrt(d2) || 1;
    if (d < r0) {
      list.splice(i, 1);
      eaten++;
      continue;
    }
    const a = G3 / (d2 + r0 * r0) * Math.min(1, (reach - d) / (reach * 0.25)) * wt * dt, ux = dx / d, uy = dy / d;
    q.vx += (ux - uy * swirl) * a;
    q.vy += (uy + ux * swirl) * a;
    const drag = Math.min(0.2, (1 - d / reach) * 1.6 * dt);
    q.vx -= q.vx * drag;
    q.vy -= q.vy * drag;
    const v = Math.hypot(q.vx, q.vy);
    if (v > vmax) q.vx *= vmax / v, q.vy *= vmax / v;
  }
  return eaten;
}
var PK = { FLAME: 0, SOOT: 1 };
var Puffs = class {
  constructor(o) {
    this.R = o.rng;
    this.list = [];
    this.t = 0;
    this.F = ramp(o.flame);
    this.soot = ramp(o.soot);
    this.cap = hex(o.cap);
    this.rim = ramp(o.rim);
    this.floor = o.floor ?? null;
  }
  spawn(k, x, y, vx, vy, life, size, delay = 0, smokes = false) {
    this.list.push({ k, x, y, vx, vy, life, max: life, size, delay, smokes, seed: this.R.next() * 100 });
  }
  get count() {
    return this.list.length;
  }
  update(dt) {
    this.t += dt;
    const t = this.t;
    for (let i = this.list.length - 1; i >= 0; i--) {
      const q = this.list[i];
      if (q.delay > 0) {
        q.delay -= dt;
        continue;
      }
      if ((q.life -= dt) <= 0) {
        if (q.k === PK.FLAME && q.smokes) this.spawn(PK.SOOT, q.x, q.y - 1, q.vx * 0.5, q.vy * 0.5 - 6, this.R.range(0.9, 1.6), q.size * 1.25);
        this.list.splice(i, 1);
        continue;
      }
      if (q.k === PK.FLAME) {
        q.vy -= 95 * dt;
        q.vx += Math.sin(t * 17 + q.seed) * 30 * dt;
        q.vx -= q.vx * 5 * dt;
        q.vy -= q.vy * 3.2 * dt;
      } else {
        q.vy -= 18 * dt;
        q.vx += Math.sin(t * 1.3 + q.seed) * 8 * dt;
        q.vx -= q.vx * 1.6 * dt;
        q.vy -= q.vy * 1.3 * dt;
      }
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      if (this.floor && q.k === PK.SOOT) {
        const f = this.floor(q.x) - q.size * 0.6;
        if (q.y > f) q.y = f, q.vy = Math.min(0, q.vy), q.vx *= 1 - 2 * dt;
      }
    }
  }
  draw(p, kind, light = null) {
    const F = this.F, n = F.length;
    for (const q of this.list) {
      if (q.delay > 0 || q.k !== kind) continue;
      const k = q.life / q.max, age = 1 - k, x = q.x, y = q.y;
      if (q.k === PK.FLAME) {
        const heat2 = Math.min(0.999, Math.pow(age, 0.62) + q.seed % 1 * 0.1), idx = Math.min(n - 2, Math.floor(heat2 * (n - 1)));
        const r2 = q.size * (0.55 + 0.45 * Math.min(1, age * 7)) * (1 - age * 0.55), c = F[idx];
        if (idx >= n - 3) p.disc(x, y, r2, c, Math.min(1, k * 3) * 0.8);
        else {
          p.circle(x, y, r2, F[Math.min(n - 1, idx + 2)]);
          p.circle(x - r2 * 0.16, y - r2 * 0.22, r2 * 0.78, c);
          if (r2 > 1.6) p.circle(x, y - r2 * 0.9, r2 * 0.42, c);
          if (idx <= 3 && r2 > 1.8) p.circle(x - r2 * 0.28, y - r2 * 0.34, r2 * 0.36, F[Math.max(0, idx - 1)]);
          if (idx < 6) p.glow(x, y, r2 * 2.4 + 2, c, 0.2 * k);
        }
        continue;
      }
      const r = q.size * (0.65 + Math.min(1, age * 2.5) * 0.45 + age * 0.45);
      const a = Math.min(1, age * 10) * Math.min(1, k * 2.2) * 0.72, body3 = mix(this.soot[0], this.soot[1], age);
      const edge = a * 0.5, core = 1 - (1 - a * 0.5) * (1 - a * 0.62);
      p.disc(x, y + r * 0.06, r, body3, (d) => d < 0.72 ? core : edge);
      const lk = light ? light.k : 0;
      if (lk < 0.5) p.disc(x - r * 0.2, y - r * 0.32, r * 0.48, this.cap, a * 0.32 * (1 - age * 0.7) * (1 - lk * 2));
      if (lk <= 0.02) continue;
      const lx = light.x - x, ly = light.y - y, dl = Math.sqrt(lx * lx + ly * ly) || 1, ux = lx / dl, uy = ly / dl;
      const lit = Math.min(1, light.k * clamp(1.3 - dl / light.reach)) * a;
      if (lit <= 0.02) continue;
      const [hot, warm, dim] = this.rim;
      p.disc(x + ux * r * 0.26, y + uy * r * 0.26, r * 0.72, dim, lit * 0.55);
      p.disc(x + ux * r * 0.5, y + uy * r * 0.5, r * 0.46, warm, lit * 0.5);
      if (r > 3) p.disc(x + ux * r * 0.68, y + uy * r * 0.68, r * 0.24, hot, lit * 0.4);
    }
  }
};
function shard(p, b, C, lx, ly, lk) {
  const fa = Math.min(1, b.life / 0.4), ca = Math.cos(b.a), sa = Math.sin(b.a), L5 = Math.max(2, b.s), W3 = Math.max(2, L5 * 0.55);
  const side = -sa * (lx - b.x) + ca * (ly - b.y) > 0 ? 1 : -1;
  const rim = lk > 0.6 ? C[6] : lk > 0.3 ? C[5] : lk > 0.08 ? C[4] : C[3], E = L5 / 2 + 1.5;
  p.shade(b.x - E, b.y - E, b.x + E, b.y + E, (x, y, out) => {
    const dx = x - b.x, dy = y - b.y, u = dx * ca + dy * sa, v = (-dx * sa + dy * ca) * side;
    if (u < -L5 / 2 - 0.4 || u > L5 / 2 + 0.4) return;
    const half = W3 / 2 * (L5 / 2 - u) / L5 + 0.4;
    if (Math.abs(v) > half) return;
    out.a = fa;
    if (u > L5 / 2 - 1.3 && lk > 0.3) return WHITE;
    if (v > half - 1) return u > -L5 / 4 ? rim : C[Math.max(3, C.indexOf(rim) - 1)];
    return v < -half + 1 ? C[1] : C[2];
  });
  if (lk > 0.04) p.glow(b.x, b.y, 3 + L5 * 0.6, C[5], 0.2 * lk * fa);
}
var Drops2 = class {
  constructor(o = {}) {
    this.list = [];
    this.floor = o.floor ?? (() => 0);
    this.onLand = o.onLand ?? null;
    this.g = o.g ?? 0.8;
  }
  add(x, y, vx, vy, size = 1) {
    this.list.push({ x, y, vx, vy, size });
  }
  update(dt) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const d = this.list[i];
      d.vy += GRAVITY * this.g * dt;
      d.vx -= d.vx * 0.4 * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      const f = this.floor(d.x);
      if (d.vy > 0 && d.y >= f) {
        this.onLand?.(d.x, f, d.vy, d.size);
        this.list.splice(i, 1);
      }
    }
  }
  draw(p, body3, shine) {
    for (const d of this.list) {
      const up = d.vy < 0;
      p.px(d.x, d.y, body3);
      if (d.size > 1.4) p.px(d.x, d.y + (up ? 1 : -1), body3);
      p.px(d.x, d.y - (d.size > 1.4 && !up ? 1 : 0), shine);
    }
  }
};
function floorPool(p, C, rx, t, ripples) {
  if (rx < 1) return;
  const ry = rx * 0.17 + 0.6;
  p.shade(-rx - 3, -ry - 2, rx + 3, ry + 2, (x, y) => {
    const dx = x / rx, dy = (y - 0.5) / ry, d = Math.sqrt(dx * dx + dy * dy);
    if (d > 1.18) return;
    if (d > 1) {
      if (dy < 0 && d < 1.09) return Math.abs(dx) < 0.55 ? C[6] : Math.abs(dx) < 0.85 ? C[5] : C[4];
      if (dy >= 0 && d < 1.09) return C[2];
      return y > -0.5 && noise(x * 0.7, 9) > 0.15 ? C[1] : void 0;
    }
    for (const r of ripples) {
      const age = t - r.t0, rr = age * 46 * r.w + 1, ex = x - r.x, ey = (y - 0.5) / 0.17, e = Math.sqrt(ex * ex + ey * ey) || 1;
      const g = Math.sqrt(ex * ex + (ey / 0.17) ** 2) / e;
      if (Math.abs(e - rr) < 0.55 * g && age < r.life) return age < r.life * 0.5 ? C[4] : C[3];
    }
    if (dy < -0.55 && dy > -0.85 && noise(x * 0.25 + t * 1.3, 4) > 0.2) return noise(x * 0.6 - t * 2, 6) > 0.55 ? C[5] : C[2];
    if (dy < -0.35 && d > 0.72) return d > 0.9 ? C[3] : C[2];
    return d > 0.86 ? C[1] : C[0];
  });
}

// vendor/pixelfx/src/fx/shadow/shadow-flames.js
var meta28 = {
  name: "Shadow flames",
  desc: "Inside-out fire on the floor: a black heart wrapped in violet flame with pale skin and tips, shedding embers and dark smoke.",
  tags: ["shadow", "fire", "flame", "ground", "dark", "magic", "loop"],
  size: [104, 112],
  origin: [52, 102],
  duration: 2.4,
  loop: true,
  fps: 30,
  bg: "ground",
  options: { palette: VOID, seed: 12 }
};
var D3 = 2.4;
var GX = 22;
var GY = 60;
var TONGUES = [[-11, 20, 4.2, 1], [11, 22, 4.4, 2], [-6, 31, 5.4, 3], [6, 29, 5.2, 4], [0, 40, 6.6, 5]];
var LAYERS2 = [[1, 1, 0], [0.8, 0.88, 1], [0.54, 0.68, 2], [0.32, 0.48, 3]];
var lnoise = (t, v, seed2, speed = 5) => noise2(Math.cos(TAU * t / D3) * speed + v, Math.sin(TAU * t / D3) * speed, seed2);
function drawBack7(p, t, o) {
  const C = fit(o.palette, 8), S = o.seed;
  p.ellipse(0, 0.5, 22, 3.2, (d) => d < 0.6 ? C[0] : C[1], (d) => d < 0.85 ? 1 : (1 - d) * 6);
  p.glow(0, -2, 46, C[4], 0.3);
  cycle(t, D3, 14, S + 1, (r) => r.range(1.2, 1.9), (age, L5, r) => {
    const u = age / L5, x = r.range(-6, 6) + Math.sin(u * 4 + r.range(0, 6)) * 5 * u, y = -30 - u * r.range(36, 52), rad = 3 + u * 6;
    const a = Math.min(1, u * 6) * (1 - u) * 0.7;
    p.disc(x, y, rad, mix(mix(C[3], C[2], 0.5), C[1], u), a);
    p.disc(x - rad * 0.2, y - rad * 0.3, rad * 0.5, C[3], a * 0.4);
    p.disc(x, y + rad * 0.45, rad * 0.55, C[5], a * 0.45 * (1 - u));
  });
}
function draw9(p, t, o) {
  const C = fit(o.palette, 8), S = o.seed, TONE = [C[6], C[4], C[2], C[0]];
  const grid = new Int8Array(GX * 2 * GY).fill(-1), set = (x, y, v) => {
    const i = Math.round(x) + GX, j = Math.round(y) + GY;
    if (i >= 0 && j >= 0 && i < GX * 2 && j < GY) grid[j * GX * 2 + i] = v;
  };
  const order = TONGUES.map((_, i) => i).sort((a, b) => Math.abs(TONGUES[b][0]) - Math.abs(TONGUES[a][0]));
  for (const i of order) {
    const [dx, H0, w, n] = TONGUES[i], h = H0 * (0.78 + 0.22 * lnoise(t, n * 3, n, 4)), sway = lnoise(t, n * 7, n + 9, 3) * 3;
    for (const [lw, lh, tone2] of LAYERS2) {
      const Hl = h * lh;
      for (let r = 0; r <= Hl; r++) {
        const u = r / Math.max(1, Hl);
        const half = w * lw * Math.pow(1 - u, 0.85) * Math.min(1, (r + 1.5) / 3.5) + lnoise(t, r * 0.45 + n, n + 20, 6) * 1.1 + lnoise(t, r * 1.3 + n * 5, n + 50, 9) * 0.6;
        const cx = dx + sway * u * u * lh + lnoise(t, r * 0.2 + n * 2, n + 30, 5) * u * 1.4;
        if (half < 0.3) continue;
        for (let x = Math.round(cx - half); x <= Math.round(cx + half); x++) {
          if (tone2 === 0 && u > 0.45 && lnoise(t, x * 0.9 + r * 0.7 + n, n + 60, 8) > 0.35) continue;
          set(x, -r, tone2);
        }
      }
    }
  }
  for (let j = 0; j < GY; j++)
    for (let i = 0; i < GX * 2; i++) {
      const v = grid[j * GX * 2 + i];
      if (v < 0) continue;
      const x = i - GX, y = j - GY;
      let c = TONE[v];
      if (v === 0 && y < -24 && (grid[(j - 1) * GX * 2 + i] ?? -1) < 0) c = y < -32 ? WHITE : C[7];
      p.px(x + 0.5, y + 0.5, c);
    }
  cycle(t, D3, 34, S, (r) => r.range(0.25, 0.5), (age, L5, r) => {
    const u = age / L5, k = r.int(0, 4), [dx, H0] = TONGUES[k], x = dx + r.range(-4, 4) + u * r.range(-5, 5), y = -H0 * r.range(0.45, 0.85) - u * r.range(10, 20);
    const rad = r.range(1, 2.2) * (1 - u) + 0.3;
    p.circle(x, y, rad + 0.6, u < 0.5 ? C[6] : C[4]);
    if (rad > 1) p.circle(x, y + 0.4, rad * 0.5, u < 0.3 ? C[2] : C[4]);
  });
  cycle(t, D3, 30, S + 2, (r) => r.range(1, 1.8), (age, L5, r) => {
    const u = age / L5, x = r.range(-12, 12) + Math.sin(u * 6 + r.range(0, 6)) * 5 * u, y = -10 - u * r.range(40, 70);
    if (u > 0.7 && Math.sin(age * 40 + x) < 0) return;
    p.px(x, y, u < 0.3 ? WHITE : u < 0.6 ? C[7] : C[6]);
    p.glow(x, y, 3, C[6], 0.35 * (1 - u));
  });
  const fl = 0.85 + 0.15 * lnoise(t, 0, 77, 6);
  p.glow(0, -16, 52, C[4], 0.5 * fl);
  p.glow(0, -12, 26, C[6], 0.34 * fl);
  for (let j = 0; j < GY; j++)
    for (let i = 0; i < GX * 2; i++) if (grid[j * GX * 2 + i] === 3) {
      const sx = p.cellX(i - GX + 0.5, j - GY + 0.5) - p.ox, sy = p.cellY(i - GX + 0.5, j - GY + 0.5) - p.oy;
      if (sx >= 0 && sy >= 0 && sx < p.w && sy < p.h) p.L[sy * p.w + sx] = 0;
    }
}

// vendor/pixelfx/src/fx/ui/confetti.js
var confetti_exports = {};
__export(confetti_exports, {
  create: () => create20,
  meta: () => meta29
});
var meta29 = {
  name: "Confetti",
  desc: "Two party poppers bang one after the other: paper bits and curly streamers burst out, stall, then tumble and flutter down, flipping, and settle on the floor.",
  tags: ["ui", "celebration", "confetti", "party", "reward", "one-shot"],
  size: [200, 140],
  origin: [100, 126],
  duration: 3.4,
  loop: false,
  fps: 30,
  bg: "ground",
  options: { palette: ["#ff4a5a", "#ff9a2a", "#ffe03c", "#5ad84a", "#3cc8ff", "#7a6cff", "#f53cd1"], seed: 11 }
};
var POPPERS = [
  { x: -74, y: -1, a: -Math.PI / 2 + 0.62, t: 0.1 },
  { x: 74, y: -1, a: -Math.PI / 2 - 0.62, t: 0.26 }
];
var INK7 = hex("#141019");
function popper(p, x, y, a, k, C, alpha) {
  const ca = Math.cos(a), sa = Math.sin(a), bx = x - ca * k, by = y - sa * k;
  p.shade(bx - 12, by - 12, bx + 12, by + 12, (px, py, o) => {
    const dx = px - bx, dy = py - by, u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
    if (u < 0 || u > 11) return;
    const hw = 0.8 + u * 0.32;
    if (Math.abs(v) > hw + 0.6) return;
    o.a = alpha;
    if (Math.abs(v) > hw - 0.4 || u > 10.2 || u < 0.8) return INK7;
    const stripe = Math.floor((u + v * 0.6) / 2.2) % 2 === 0;
    return stripe ? v < 0 ? C[2] : scale(C[2], 0.75) : v < 0 ? WHITE : hex("#c8c0d8");
  });
}
function create20(o) {
  const C = fit(o.palette, 7), R = new Rng(o.seed);
  const ps = new Particles({ rng: R, ground: () => 0, sparks: ["#ffffff", "#fff3a6", "#ffc23d", "#ff8a2a"] }), lights = new Lights();
  const bits = [], ribbons = [], fired = [false, false], end = meta29.duration - 0.05;
  const kick = (t2, pp) => t2 < pp.t ? 0 : 3 * Math.exp(-(t2 - pp.t) * 14);
  function fire(pp) {
    const mx = pp.x + Math.cos(pp.a) * 11, my = pp.y + Math.sin(pp.a) * 11;
    lights.add(mx, my, 34, WHITE, 0.6, 0.12);
    lights.add(mx, my, 50, C[2], 0.4, 0.4);
    for (let i = 0; i < 6; i++) ps.spawn(P.SMOKE, mx, my, Math.cos(pp.a) * R.range(20, 60) + R.range(-10, 10), Math.sin(pp.a) * R.range(20, 60), R.range(0.6, 1), hex("#5d5660"), R.range(2.5, 4));
    for (let i = 0; i < 12; i++) {
      const an = pp.a + R.range(-0.5, 0.5), sp = R.range(120, 260);
      ps.spawn(P.SPARK, mx, my, Math.cos(an) * sp, Math.sin(an) * sp, R.range(0.1, 0.25));
    }
    for (let i = 0; i < 46; i++) {
      const an = pp.a + R.range(-0.38, 0.38), sp = R.range(200, 380);
      bits.push({ x: mx, y: my, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, c: R.pick(C), w: R.range(2, 3), h: R.range(3, 4.6), ang: R.range(0, TAU), spin: R.range(-14, 14), flip: R.range(0, TAU), fs: R.range(5, 13), ph: R.range(0, TAU), amp: R.range(5, 12), fw: R.range(2, 3.4), x0: 0, mode: 0, rest: 0, fall: R.range(26, 40) });
    }
    for (let i = 0; i < 4; i++) {
      const an = pp.a + R.range(-0.25, 0.25), sp = R.range(220, 330), n = 11;
      ribbons.push({ pts: Array.from({ length: n }, () => [mx, my]), vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, c: R.pick(C), ph: R.range(0, TAU), amp: R.range(6, 12), fw: R.range(1.5, 2.4), mode: 0, x0: 0, curl: R.range(0.7, 1.1), fall: R.range(22, 32) });
    }
  }
  let t = 0;
  return {
    update(dt) {
      t += dt;
      POPPERS.forEach((pp, i) => !fired[i] && t >= pp.t && (fired[i] = true, fire(pp)));
      for (const b of bits) {
        if (b.mode === 2) {
          b.rest += dt;
          continue;
        }
        b.flip += b.fs * dt;
        if (b.mode === 0) {
          b.vx -= b.vx * 3.4 * dt;
          b.vy -= b.vy * 3.4 * dt - 140 * dt;
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          b.ang += b.spin * dt;
          if (Math.hypot(b.vx, b.vy) < 40) b.mode = 1, b.x0 = b.x - Math.sin(b.ph) * b.amp;
        } else {
          b.ph += b.fw * dt;
          b.x0 += b.vx * dt;
          b.vx -= b.vx * 2 * dt;
          b.x = b.x0 + Math.sin(b.ph) * b.amp;
          b.y += b.fall * (0.4 + 0.9 * Math.abs(Math.cos(b.ph))) * dt;
          b.ang = Math.cos(b.ph) * 0.9;
          if (b.y >= -1) b.y = -0.5, b.mode = 2, b.ang = R.range(-0.3, 0.3), b.flip = 0;
        }
      }
      for (const r of ribbons) {
        const h = r.pts[0];
        if (r.mode === 0) {
          r.vx -= r.vx * 3 * dt;
          r.vy -= r.vy * 3 * dt - 120 * dt;
          h[0] += r.vx * dt;
          h[1] += r.vy * dt;
          if (Math.hypot(r.vx, r.vy) < 35) r.mode = 1, r.x0 = h[0] - Math.sin(r.ph) * r.amp;
        } else if (h[1] < -1) {
          r.ph += r.fw * dt;
          r.x0 += r.vx * dt;
          r.vx -= r.vx * 2 * dt;
          h[0] = r.x0 + Math.sin(r.ph) * r.amp;
          h[1] += r.fall * (0.5 + 0.7 * Math.abs(Math.cos(r.ph))) * dt;
        }
        for (let i = 1; i < r.pts.length; i++) {
          const a = r.pts[i - 1], b = r.pts[i];
          b[1] = Math.min(-0.5, b[1] + 20 * dt);
          const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
          if (d > 2.6) b[0] = a[0] + dx / d * 2.6, b[1] = a[1] + dy / d * 2.6;
        }
      }
      ps.update(dt);
      lights.update(dt);
    },
    drawBack(p) {
      ps.draw(p, "back");
    },
    draw(p) {
      const fade = 1 - seg(t, end - 0.45, end - 0.05);
      for (const pp of POPPERS) {
        const k = kick(t, pp);
        popper(p, pp.x, pp.y, pp.a, k, C, 1 - seg(t, 2.5, 2.9));
        const ft = t - pp.t;
        if (ft > 0 && ft < 0.12) sparkle(p, pp.x + Math.cos(pp.a) * 13, pp.y + Math.sin(pp.a) * 13, 7 * (1 - ft / 0.12), WHITE, C[2], 0.7);
      }
      for (const r of ribbons) {
        const pts = r.pts.map(([x, y], i) => [x + Math.sin(i * r.curl + t * 9 + r.ph) * (i ? 1.6 : 0), y]);
        for (let i = 1; i < pts.length; i++) {
          const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], front = Math.sin(i * r.curl + t * 9 + r.ph) > 0;
          p.line(x0, y0, x1, y1, front ? r.c : scale(r.c, 0.6), fade);
          p.line(x0 + 1, y0, x1 + 1, y1, front ? mix(r.c, WHITE, 0.35) : scale(r.c, 0.45), fade);
        }
      }
      for (const b of bits) {
        if (b.y > 1) continue;
        const fw = b.mode === 2 ? 1 : Math.cos(b.flip), w = Math.max(0.5, Math.abs(fw) * b.w), ca = Math.cos(b.ang), sa = Math.sin(b.ang);
        const c = fw >= 0 ? b.c : scale(b.c, 0.62), a = fade;
        if (b.mode === 2) {
          p.dot(b.x, b.y, scale(b.c, 0.8), a);
          p.dot(b.x + 1, b.y, scale(b.c, 0.6), a);
          continue;
        }
        p.shade(b.x - 4, b.y - 4, b.x + 4, b.y + 4, (x, y, out) => {
          const dx = x - b.x, dy = y - b.y, u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
          if (Math.abs(u) > w / 2 + 0.2 || Math.abs(v) > b.h / 2) return;
          out.a = a;
          return Math.abs(fw) > 0.92 && v < -b.h / 2 + 1 ? WHITE : c;
        });
        if (Math.abs(fw) > 0.97) p.glow(b.x, b.y, 5, mix(b.c, WHITE, 0.5), 0.35 * fade);
      }
      ps.draw(p, "front");
      lights.draw(p);
    }
  };
}

// vendor/pixelfx/src/fx/status/haste.js
var haste_exports = {};
__export(haste_exports, {
  act: () => act9,
  draw: () => draw10,
  drawBack: () => drawBack8,
  meta: () => meta30
});
var meta30 = {
  name: "Haste",
  desc: "Sped up: striped after-images stream out behind, speed lines whip past, dust kicks off the heels and the leading edge catches the wind. Faces right.",
  tags: ["status", "haste", "speed", "fast", "buff", "directional", "loop"],
  size: [100, 56],
  origin: [64, 48],
  duration: 1.2,
  loop: true,
  fps: 30,
  bg: "ground",
  actor: 2,
  options: { palette: ["#4c25ab", "#773ae4", "#5b6cff", "#5eb0ff", "#a3dcff", "#ccf6ff", "#ffffff"], dust: "#8a8090", seed: 4 }
};
var RUN = { turn: 0.25, lean: 4 };
var R1 = { ...RUN, crouch: 3, ffx: 12, ffy: -5, fbx: -10, fby: -8, toeB: true, fx: -7, fy: -19, bx: 12, by: -27 };
var R2 = { ...RUN, crouch: 1, ffx: 4, ffy: -8, fbx: -1, fby: -5, fx: 3, fy: -18, bx: 5, by: -19 };
var R3 = { ...RUN, crouch: 3, ffx: -10, ffy: -8, toeF: true, fbx: 12, fby: -5, fx: 14, fy: -27, bx: -5, by: -19 };
var R4 = { ...RUN, crouch: 1, ffx: -1, ffy: -5, fbx: 4, fby: -8, fx: 5, fy: -19, bx: 3, by: -18 };
var act9 = {
  onBody: true,
  follow: 0,
  poses: [[0, R1], [0.1, R2, "snap"], [0.2, R3, "snap"], [0.3, R4, "snap"], [0.4, R1, "snap"], [0.5, R2, "snap"], [0.6, R3, "snap"], [0.7, R4, "snap"], [0.8, R1, "snap"], [0.9, R2, "snap"], [1, R3, "snap"], [1.1, R4, "snap"], [1.2, R1, "snap"]]
};
var D4 = meta30.duration;
var LEVELS = /* @__PURE__ */ new WeakMap();
function levels(a) {
  let l = LEVELS.get(a.mask);
  if (l) return l;
  const S = shape(a);
  l = S.body.map(([x, y]) => {
    const v = luma(colorAt(a, x, y));
    return [x, y, v < 0.24 ? 1 : v < 0.66 ? 2 : 3];
  });
  LEVELS.set(a.mask, l);
  return l;
}
function drawBack8(p, t, o) {
  const C = fit(o.palette, 7), a = o.actor, L5 = levels(a), S = shape(a), f = Math.floor(t * 30);
  for (let g = 3; g >= 1; g--) {
    const dx = -g * 14 - Math.round(rand(f >> 1, g, 3) * 1.6), every = [0, 3, 4, 0][g];
    p.outline(a.mask, a.x + dx, a.y, (mx, my) => g === 3 && (mx + my) % 2 ? 0 : C[5 - g]);
    if (every)
      for (const [x, y, v] of L5) {
        if (((y + f) % every + every) % every) continue;
        p.px(a.x + x + dx, a.y + y, C[Math.max(0, Math.min(6, 5 - g + v - 2))]);
      }
    p.glow(a.x + a.w / 2 + dx, a.y + a.h * 0.45, 16, C[3], 0.12 * (1 - g * 0.25));
  }
  for (const [x, y, dir] of S.side) {
    if (dir > 0 || (y + (f >> 1)) % 3) continue;
    const len2 = 3 + Math.floor(rand(y, f >> 1, 5) * 6);
    for (let d = 1; d <= len2; d++) p.dot(a.x + x - d, a.y + y, d < 3 ? C[5] : C[4], 1 - d / (len2 + 1));
  }
  lines(p, C, a, t, o.seed, false);
  const dust = hex(o.dust);
  cycle(t, D4, 12, o.seed + 5, (r) => r.range(0.45, 0.7), (age, life, r, i) => {
    const u = age / life, foot = i % 2 ? -7 : 3, x = foot + travel(-r.range(50, 100), 0, 3.5, age), y = -1.5 - travel(r.range(6, 18), 0, 3.5, age);
    const rad = r.range(2.6, 4.6) * (0.6 + 1 * u), k = Math.pow(1 - u, 1.2) * Math.min(1, u * 10);
    p.disc(x, y, rad, dust, k * 0.5);
    p.disc(x + rad * 0.05, y + rad * 0.08, rad * 0.74, dust, k * 0.62);
    p.disc(x - rad * 0.22, y - rad * 0.3, rad * 0.5, C[5], k * 0.25);
  });
}
function lines(p, C, a, t, seed2, front) {
  cycle(t, D4, front ? 5 : 11, seed2 + (front ? 9 : 7), (r) => r.range(0.12, 0.26), (age, life, r) => {
    const u = age / life, y = a.y + r.range(2, a.h - 3), len2 = r.range(10, 26) * (front ? 0.7 : 1);
    const x = r.range(-14, 4) - age * r.range(160, 240);
    for (let d = 0; d < len2; d++) {
      if (d > len2 * 0.45 && d % 2) continue;
      p.dot(x + d, y, d < 2 ? C[6] : d < len2 * 0.4 ? C[5] : C[3], (1 - d / len2) * (1 - u) * (front ? 0.7 : 1.1));
    }
    p.light(x, y, C[4], 0.4 * (1 - u));
  });
}
function draw10(p, t, o) {
  const C = fit(o.palette, 7), a = o.actor, S = shape(a);
  for (const [x, y, dir] of S.side) if (dir > 0 && rand(x, y, Math.floor(t * 15)) < 0.85) p.px(a.x + x, a.y + y, rand(y, Math.floor(t * 15), 2) < 0.3 ? C[6] : C[5]);
  lines(p, C, a, t, seed(o), true);
  p.glow(-6, a.y + a.h * 0.5, 22, C[3], 0.16);
  p.glow(0, a.y + a.h * 0.45, 30, C[3], 0.16);
  p.glow(a.x + a.w, a.y + a.h * 0.5, 10, C[5], 0.12 + 0.06 * Math.sin(t / D4 * TAU * 3));
}
var seed = (o) => o.seed;

// vendor/pixelfx/src/fx/status/rage.js
var rage_exports = {};
__export(rage_exports, {
  act: () => act10,
  actorAlpha: () => actorAlpha4,
  draw: () => draw11,
  drawBack: () => drawBack9,
  meta: () => meta31
});
var meta31 = {
  name: "Rage",
  desc: "Seething: the body judders on every heartbeat, an anger mark throbs at the temple, eyes burn, steam jets off the head, stress lines flash out and the floor cracks hot underfoot.",
  tags: ["status", "rage", "berserk", "anger", "buff", "loop"],
  size: [80, 80],
  origin: [40, 70],
  duration: 1.2,
  loop: true,
  fps: 30,
  bg: "ground",
  actor: 2,
  options: {
    palette: ["#1a0208", "#4a0612", "#8a0c1c", "#c81828", "#ff3040", "#ff7a7a", "#ffc8c8", "#ffffff"],
    heat: ["#5a0a0a", "#c8281a", "#ff7a2a", "#ffd27a"],
    steam: "#f2e8ee",
    seed: 6
  }
};
var SEETHE = { turn: 1, crouch: 4, fx: -13, fy: -19, bx: 13, by: -19, ffx: -8, fbx: 9 };
var THUD = { ...SEETHE, crouch: 6, fy: -23, by: -23 };
var act10 = {
  onBody: true,
  poses: [[0, SEETHE], [0.05, THUD, "snap"], [0.17, SEETHE, "snap"], [0.29, { ...THUD, crouch: 5 }, "snap"], [0.4, SEETHE, "snap"], [1.2, SEETHE]]
};
var D5 = meta31.duration;
var LUB2 = 0.05;
var DUB2 = 0.29;
var G = 760;
var pulse2 = (t, at3, w = 0.06) => Math.exp(-(((((t - at3) % D5 + D5 + D5 / 2) % D5 - D5 / 2) / w) ** 2));
var beat3 = (t) => pulse2(t, LUB2) + 0.65 * pulse2(t, DUB2);
var since = (t, at3) => ((t - at3) % D5 + D5) % D5;
var shaking = (t) => since(t, LUB2 - 0.02) < 0.13 || since(t, DUB2 - 0.02) < 0.09;
var actorAlpha4 = (t) => shaking(t) ? 0 : 1;
var MARK2 = [
  bitmap(["..#.#..", "..#.#..", "##...##", ".......", "##...##", "..#.#..", "..#.#.."]),
  bitmap(["...#.#...", "...#.#...", "..##.##..", "###...###", ".........", "###...###", "..##.##..", "...#.#...", "...#.#..."])
];
var CRACKS = /* @__PURE__ */ new Map();
function cracks2(a, seed2) {
  if (CRACKS.has(seed2)) return CRACKS.get(seed2);
  const S = shape(a), [fl, fr] = S.rows[S.h - 1], R = new Rng(seed2 * 31 + 7), out = [];
  for (const [x0, dir] of [[a.x + fl + 2, -1], [a.x + fr - 1, 1], [a.x + (fl + fr) / 2, -1], [a.x + (fl + fr) / 2 + 1, 1]]) {
    let x = x0, y = 0.5;
    const pts = [[x, y]], n = R.int(5, 9);
    for (let i = 0; i < n; i++) {
      x += dir * R.range(1.2, 2.4);
      y = clamp(y + R.range(-0.9, 0.9), 0, 2.5);
      pts.push([x, y]);
      if (i > 1 && R.chance(0.3)) out.push([[x, y], [x + dir * R.range(1, 2), clamp(y + R.sign() * R.range(0.6, 1.4), 0, 3)]]);
    }
    out.push(pts);
  }
  CRACKS.set(seed2, out);
  return out;
}
function drawBack9(p, t, o) {
  const C = fit(o.palette, 8), Hh = fit(o.heat, 4), a = o.actor, b = beat3(t), stamp2 = Math.exp(-since(t, LUB2) / 0.18);
  cycle(t, D5, 9, o.seed + 2, (r) => r.range(0.7, 1.1), (age, life, r) => {
    const u = age / life, x0 = r.range(-16, 16), y = a.y + r.range(10, 40) - age * r.range(14, 22), len2 = r.range(6, 11), ph = r.range(0, TAU);
    const k = Math.sin(Math.PI * u) * 0.55;
    for (let d = 0; d < len2; d++) p.dot(x0 - len2 / 2 + d, y + Math.round(Math.sin(d * 0.9 + ph + age * 12) * 0.8), d % 3 ? C[2] : C[1], k * (1 - Math.abs(d / len2 - 0.5) * 1.4));
  });
  p.shade(-30, -4, 30, 8, (x, y, out) => {
    const d = Math.hypot(x / 28, (y - 0.5) / 4.5);
    if (d < 1) out.l = C[3], out.k = (0.2 + 0.3 * b) * (1 - d) * (1 - d);
  });
  const heat2 = 0.25 + 0.75 * stamp2;
  for (const pts of cracks2(a, o.seed))
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], far2 = i / pts.length;
      p.line(x0, y0, x1, y1, heat2 * (1 - far2 * 0.6) > 0.6 ? Hh[3] : heat2 * (1 - far2 * 0.5) > 0.35 ? Hh[2] : Hh[1]);
      if (i % 2) p.glow(x1, y1, 4, Hh[2], 0.25 * heat2 * (1 - far2 * 0.5));
    }
}
function draw11(p, t, o) {
  const C = fit(o.palette, 8), Hh = fit(o.heat, 4), a = o.actor, S = shape(a), b = beat3(t), steam = hex(o.steam);
  const shake = shaking(t), dx = shake ? Math.floor(t * 60) % 2 ? 1 : -1 : 0, dy = shake && since(t, LUB2 - 0.02) < 0.06 ? -1 : 0;
  for (const [mx2, my2] of S.body) {
    const c = colorAt(a, mx2, my2), l = luma(c), skin = l > 0.55 && (c & 255) > (c >>> 16 & 255) + 30;
    if (skin) p.px(a.x + mx2 + dx, a.y + my2 + dy, mix(c, C[4], 0.22 + 0.3 * b));
    else if (shake) p.px(a.x + mx2 + dx, a.y + my2 + dy, c);
  }
  for (const e of eyes(a)) {
    const ex = a.x + dx, ey = a.y + dy, inner = (e.x0 + e.x1) / 2 < a.w / 2 ? 1 : -1;
    for (const [x, y] of e.px) p.px(ex + x, ey + y, y === e.y0 ? C[7] : y === e.y0 + 1 ? C[6] : C[4]);
    const xi = inner > 0 ? e.x1 : e.x0, xo = inner > 0 ? e.x0 : e.x1;
    p.px(ex + xo - inner, ey + e.y0 - 2, 4280227622);
    p.px(ex + xo, ey + e.y0 - 2, 4280227622);
    p.px(ex + xi, ey + e.y0 - 1, 4280227622);
    p.glow(ex + (e.x0 + e.x1 + 1) / 2, ey + e.y0 + 1, 5, C[5], 0.35 + 0.35 * b);
  }
  const big = pulse2(t, LUB2 + 0.02, 0.05) > 0.35 || pulse2(t, DUB2 + 0.02, 0.04) > 0.6;
  const mx = a.x + a.w * 0.86 + dx, my = a.y + 3 + dy;
  icon(p, mx, my, 5, MARK2[big ? 1 : 0], [C[0], C[3], C[4], C[5]]);
  p.px(mx - (big ? 3 : 2), my - (big ? 3 : 2), C[6]);
  p.glow(mx, my, 8, C[4], 0.25 + 0.4 * b);
  for (const [at3, n, power] of [[LUB2 + 0.04, 7, 1], [DUB2 + 0.04, 4, 0.75]])
    for (const side of [-1, 1])
      for (let i = 0; i < n; i++) {
        const age = since(t, at3 + i * 0.016), life = 0.22 + 0.12 * rand(i, side, 3);
        if (age >= life) continue;
        const u = age / life, ang = -Math.PI / 2 + side * (0.5 + 0.2 * rand(i, side, 5)), sp = (90 + 40 * rand(i, side, 7)) * power;
        const x = side * a.w * 0.36 + Math.cos(ang) * travel(sp, 0, 7, age), y = a.y + 3 + Math.sin(ang) * travel(sp, 0, 7, age) - 8 * age;
        const rad = (1 + 3.2 * Math.sqrt(u)) * (0.8 + 0.4 * rand(i, side, 9)), k = Math.min(1, u * 12) * Math.pow(1 - u, 2);
        p.disc(x, y, rad, steam, 0.7 * k);
        p.disc(x - rad * 0.2, y - rad * 0.25, rad * 0.6, 4294967295, 0.6 * k);
        if (u < 0.3) p.dot(x, y, 4294967295, 1 - u / 0.3);
      }
  for (const [at3, n, len2] of [[LUB2, 8, 7], [DUB2, 6, 5]]) {
    const age = since(t, at3);
    if (age > 0.2) continue;
    const k = age / 0.2;
    for (let i = 0; i < n; i++) {
      const ang = -Math.PI / 2 + ((i + 0.5) / n - 0.5) * 4.4, r0 = 15 + 6 * k, ca = Math.cos(ang), sa = Math.sin(ang), cx = 0, cy = a.y + 12;
      const pts = [];
      for (let j = 0; j <= 3; j++) {
        const r = r0 + j / 3 * len2, off = j % 2 ? 1.3 : -0.4;
        pts.push([cx + ca * r - sa * off, cy + sa * r + ca * off]);
      }
      p.polyline(pts, (u) => u > 0.66 ? C[7] : u > 0.33 ? C[5] : C[4], 1.2 - k);
      p.glowLine(pts[0][0], pts[0][1], pts[3][0], pts[3][1], 3, C[4], 0.3 * (1 - k));
    }
  }
  const st = since(t, LUB2);
  for (let i = 0; i < 10; i++) {
    const life = 0.5 + 0.5 * rand(i, 11), age = st - 0.02 * rand(i, 12);
    if (age < 0 || age > life) continue;
    const x = (rand(i, 13) - 0.5) * 30 + Math.sin(age * 9 + i) * 1.5 * age, y = -1 + travel(-(40 + 50 * rand(i, 14)), -20, 1.6, age);
    ember2(p, x, y, age / life, [Hh[3], Hh[2], Hh[1]], age + i);
  }
  for (let i = 0; i < 12; i++) {
    const vx = (rand(i, 21) - 0.5) * 90, vy = -(40 + 70 * rand(i, 22)), tt = st;
    const x = (rand(i, 23) - 0.5) * 18 + vx * tt, y = -1 + vy * tt + 0.5 * G * tt * tt;
    if (tt > 0.6 || y > 0) continue;
    p.px(x, y, i % 3 ? C[2] : 4285161074);
  }
  p.glow(0, a.y + 10, 26, C[4], 0.12 + 0.4 * b);
  p.glow(0, a.y + 22, 34, C[3], 0.08 + 0.18 * b);
}

// vendor/pixelfx/src/fx/fire/fire-tornado.js
var fire_tornado_exports = {};
__export(fire_tornado_exports, {
  draw: () => draw12,
  meta: () => meta32
});
var meta32 = {
  name: "Fire tornado",
  desc: "A spinning funnel of fire: spiral bands turning round it, licks flung off its sides, a ring of flame whirling at its foot, embers orbiting it in and out of view.",
  tags: ["fire", "tornado", "vortex", "spell", "aoe", "loop"],
  size: [120, 152],
  origin: [60, 136],
  duration: 2,
  loop: true,
  fps: 30,
  bg: "ground",
  options: {
    palette: ["#4a1712", "#8a1f17", "#c9281f", "#f2561d", "#ff8a2a", "#ffc23d", "#ffe26b", "#fff3a6", "#ffffff"],
    height: 80,
    seed: 4
  }
};
var D6 = meta32.duration;
var NL2 = noiseFor(D6);
var SMOKE13 = hex("#5b5566");
var SPIN = 3;
function draw12(p, t, o) {
  const F = fit(o.palette, 9), H4 = hotFirst(F), S = o.seed, HT = o.height, ph = t / D6;
  const N7 = (rate, seed2 = 0, off = 0) => NL2(t, rate, seed2, off);
  const GLOW = mix(mix(H4[3], H4[4], 0.5), WHITE, 0.25), SMOKE2 = mix(SMOKE13, H4[6], 0.25), EMB = [H4[1], H4[2], H4[4], H4[6]];
  const cx = (v, tt = t) => 3.2 * Math.sin(v * 4.2 - tt / D6 * TAU * 2) * v + 2 * Math.sin(tt / D6 * TAU) * v;
  const rad = (v) => 3.5 + 15 * Math.pow(v, 1.35);
  const spin = (v, tt = t) => tt / D6 * TAU * SPIN + v * 5.5;
  const orbit = [];
  looped(t, D6, 30, S + 500, (r) => ({ v0: r.range(0.02, 0.7), rise: r.range(0.12, 0.3), a: r.range(0, TAU), w: r.range(4, 7), out: r.range(4, 12), life: r.range(1.2, 2.4), big: r.chance(0.2) }), (q, age) => {
    const v = q.v0 + q.rise * age, R = rad(Math.min(1, v)) + q.out + age * 4, a = q.a + q.w * age, k = 1 - age / q.life;
    const x = cx(Math.min(1, v), t) + Math.cos(a) * R, y = -v * HT + Math.sin(a) * R * 0.28, z = Math.sin(a);
    orbit.push({ x, y, z, k, vx: -Math.sin(a) * R * q.w, vy: Math.cos(a) * R * q.w * 0.28, big: q.big });
  });
  const embers = (front) => {
    for (const e of orbit) {
      if (e.z >= 0 !== front || e.k <= 0) continue;
      const sp = Math.hypot(e.vx, e.vy) || 1, L5 = Math.min(5, 1 + sp * 0.025), c = e.k > 0.6 ? EMB[0] : e.k > 0.3 ? EMB[1] : EMB[2];
      p.line(e.x - e.vx / sp * L5, e.y - e.vy / sp * L5, e.x, e.y, (u) => u > 0.6 ? c : front ? EMB[3] : H4[7]);
      if (front) p.glow(e.x, e.y, 4, c, 0.4 * e.k);
      else p.glow(e.x, e.y, 3, c, 0.15 * e.k);
    }
  };
  const ring3 = (front) => {
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * TAU + t / D6 * TAU * 2, z = Math.sin(a);
      if (z >= 0 !== front) continue;
      const n = (S * 3 + i) * 19, R = 12 + 2 * N7(2, n), x = Math.cos(a) * R, y = z * R * 0.25, h = (5 + 5 * (0.5 + 0.5 * N7(5, n + 1))) * (front ? 1 : 0.8);
      flameTongue(p, x, y, h, 1.6, -Math.cos(a + Math.PI / 2) * 3, N7, n, H4, front ? LAYERS : BACK_LAYERS);
    }
  };
  looped(t, D6, 20, S + 300, (r) => ({ a: r.range(0, TAU), life: r.range(1.2, 2), s: r.range(2.5, 4), vy: -r.range(12, 22) }), (q, age) => {
    const R = rad(1) * (0.8 + age * 0.5), a = q.a + age * 3, x = cx(1, t - age) + Math.cos(a) * R, y = -HT - 2 + q.vy * age + Math.sin(a) * R * 0.25;
    smokePuff(p, x, y, 1 - age / q.life, q.s, SMOKE2);
  });
  floorLight(p, 0, 0.5, 40, 8, GLOW, 0.4);
  embers(false);
  ring3(false);
  const fl = 0.85 + 0.15 * N7(7, S + 1);
  for (let y = 0; y >= -HT * 1.2; y--) {
    const v = -y / HT, vv = Math.min(1, v), c = cx(vv), r = rad(vv) * (1 + 0.08 * N7(3, S + 2, y * 0.1)), sp = spin(v);
    const cut2 = clamp((v - 0.72) / 0.42);
    const lickL = 0.3 * Math.max(0, pnoise(-y * 0.22 + ph * 18, 18, S + 3)), lickR = 0.3 * Math.max(0, pnoise(-y * 0.22 + ph * 18 + 9, 18, S + 4));
    for (let x = Math.floor(c - r * 1.35); x <= Math.ceil(c + r * 1.35); x++) {
      const dx = (x + 0.5 - c) / r, edge = 1 + (dx < 0 ? lickL : lickR);
      if (Math.abs(dx) > edge) continue;
      const th = Math.asin(clamp(dx, -1, 1)), depth = Math.cos(th), tear = 0.18 * pnoise(y * 0.45 + dx * 2 - ph * 30, 30, S + 6);
      const band2 = 0.5 + 0.5 * Math.sin((th + sp + tear) * 3), streak = band2 * band2 * band2;
      if (cut2 > 0 && band2 < 0.35 + cut2 * 0.6 + 0.1 * pnoise(x * 0.7 + ph * 20, 20, S + 5)) continue;
      let heat2 = 0.22 + 0.36 * depth + 0.5 * streak - 0.22 * vv + 0.1 * (1 - vv) - 0.25 * cut2;
      if (Math.abs(dx) > 1) heat2 = 0.3 - (Math.abs(dx) - 1) * 1.5;
      heat2 *= fl;
      const col = heat2 > 0.95 ? H4[0] : heat2 > 0.82 ? H4[1] : heat2 > 0.7 ? H4[2] : heat2 > 0.58 ? H4[3] : heat2 > 0.46 ? H4[4] : heat2 > 0.34 ? H4[5] : heat2 > 0.2 ? H4[6] : H4[7];
      p.px(x, y, col);
    }
    if (y % 10 === 0 && v <= 1) p.glow(c, y, r * 2 + 8, GLOW, 0.22 * fl);
  }
  looped(t, D6, 70, S + 200, (r) => ({ v: r.range(0.05, 0.95), side: r.sign(), sp: r.range(20, 50), life: r.range(0.25, 0.5), s: r.range(1.4, 2.8), f: r.next() }), (q, age) => {
    const tb = t - age, x0 = cx(q.v, tb) + q.side * rad(q.v), y0 = -q.v * HT;
    const [x, y] = drift(x0, y0, q.side * q.sp, -q.sp * 0.6, age, 0, -60, 3, 3);
    firePuff(p, x, y, 1 - age / q.life, q.s, q.f, H4, 0.1, -q.side * 0.6, -0.8);
  });
  ring3(true);
  embers(true);
  p.glow(0, -HT * 0.5, 80, GLOW, 0.28 * fl);
  p.glow(0, -6, 18, H4[2], 0.3 * fl);
}

// vendor/pixelfx/src/fx/holy/sunburst.js
var sunburst_exports = {};
__export(sunburst_exports, {
  draw: () => draw13,
  meta: () => meta33
});
var meta33 = {
  name: "Sunburst",
  desc: "A white-hot core in a gold corona; long and short rays turn slowly round it, breathing, with glints running out along them that wink at the tips.",
  tags: ["holy", "sun", "radiant", "rays", "light", "glow", "loop"],
  size: [128, 128],
  origin: [64, 64],
  duration: 4,
  loop: true,
  fps: 30,
  bg: "dark",
  options: { palette: GOLD, rays: 8, seed: 3 }
};
var CORE2 = 4.5;
var RING = 7.5;
var R0 = 9;
var frac = (x) => x - Math.floor(x);
function ray2(p, C, a, L5, w0, k) {
  const ca = Math.cos(a), sa = Math.sin(a), x1 = ca * (R0 + L5), y1 = sa * (R0 + L5), pad = w0 + 1;
  p.shade(Math.min(0, x1) - pad, Math.min(0, y1) - pad, Math.max(0, x1) + pad, Math.max(0, y1) + pad, (x, y, out) => {
    const along2 = x * ca + y * sa - R0, u = along2 / L5;
    if (u < 0 || u > 1) return;
    const across = Math.abs(-x * sa + y * ca), w = w0 / 2 * (1 - u * 0.85) + 0.25;
    if (across > w) return;
    const spine = across < 0.5, rim = across > w - 0.6 && w > 0.9;
    out.c = spine ? u < 0.4 ? WHITE : u < 0.75 ? C[6] : C[5] : rim && u > 0.15 ? C[3] : u < 0.3 ? C[6] : u < 0.62 ? C[5] : C[4];
    out.a = u < 0.72 ? k : k * (1 - (u - 0.72) / 0.28) * 1.2;
  });
  p.glowLine(ca * R0, sa * R0, ca * (R0 + L5 * 0.8), sa * (R0 + L5 * 0.8), 5, C[5], 0.16 * k);
}
function draw13(p, t, o) {
  const C = fit(o.palette, 8), N7 = o.rays * 2, T = meta33.duration, rot = t / T * (2 * TAU / N7);
  p.glow(0, 0, 62, C[4], 0.3 + 0.06 * Math.sin(t / T * TAU * 2));
  for (let i = 0; i < N7; i++) {
    const a = rot + (i + 0.5) * TAU / N7, L5 = 14 + 6 * Math.sin(a * 3 + t / T * TAU);
    p.line(Math.cos(a) * (R0 + 1), Math.sin(a) * (R0 + 1), Math.cos(a) * (R0 + L5), Math.sin(a) * (R0 + L5), (u) => u < 0.3 ? C[6] : C[5], (u) => 0.7 - u * 0.8);
  }
  for (let i = 0; i < N7; i++) {
    const a = rot + i * TAU / N7, long = i % 2 === 0, breathe = 0.86 + 0.14 * Math.sin(a * 3 - t / T * TAU * 2);
    const L5 = (long ? 36 : 21) * breathe;
    ray2(p, C, a, L5, long ? 4 : 2.6, 1);
    if (long) {
      const g = frac(t / T * 2 + a * 3 / TAU), r = R0 + g * L5;
      if (g < 0.9) {
        p.px(Math.cos(a) * r, Math.sin(a) * r, WHITE);
        p.glow(Math.cos(a) * r, Math.sin(a) * r, 5, C[6], 0.45 * (1 - g));
      } else sparkle(p, Math.cos(a) * (R0 + L5), Math.sin(a) * (R0 + L5), 1 + 3 * Math.sin((g - 0.9) / 0.1 * Math.PI), WHITE, C[6], 0.5);
    }
  }
  p.shade(-RING - 2, -RING - 2, RING + 2, RING + 2, (x, y, out) => {
    const d = Math.hypot(x, y);
    if (d > RING) return;
    const flick2 = 0.5 + 0.5 * Math.sin(Math.atan2(y, x) * 5 + t / T * TAU * 3);
    out.c = d < CORE2 ? WHITE : d < CORE2 + 1.5 ? flick2 > 0.6 ? WHITE : C[6] : flick2 > 0.5 ? C[5] : C[4];
  });
  p.glow(0, 0, 16, WHITE, 0.28);
  cycle(t, T, 10, o.seed, (g) => g.range(0.35, 0.7), (age, life, R) => {
    const a = R.range(0, TAU), d = R.range(16, 44), k = Math.sin(age / life * Math.PI);
    sparkle(p, Math.cos(a) * d, Math.sin(a) * d, 1 + 2.4 * k * R.range(0.5, 1), WHITE, C[5], 0.4 * k);
  });
}

// vendor/pixelfx/src/fx/holy/smite.js
var smite_exports = {};
__export(smite_exports, {
  create: () => create21,
  meta: () => meta34
});
var meta34 = {
  name: "Smite",
  desc: "A glint marks the spot, then a bolt of light drops like a hammer: a white flash, a shockwave over the floor, stone chips flying and cracks that glow and cool.",
  tags: ["holy", "smite", "strike", "impact", "light", "ground", "one-shot"],
  size: [224, 176],
  origin: [112, 148],
  duration: 2.8,
  loop: false,
  fps: 30,
  bg: "ground",
  options: { palette: GOLD, stone: "#5a5066", seed: 9 }
};
var TOP3 = -148;
var SY5 = 0.38;
var MARK3 = 0.42;
var HIT3 = 0.54;
var LEN = 44;
var OUTLINE5 = hex("#1a1422");
function chip(p, b, st) {
  const r = 0.6 + b.s * 0.7, fade = Math.min(1, b.life / 0.5), lx = Math.cos(b.a) * r * 0.4, ly = Math.sin(b.a) * r * 0.4;
  p.shade(b.x - r - 1, b.y - r - 1, b.x + r + 1, b.y + r + 1, (x, y, out) => {
    const dx = x - b.x, dy = y - b.y, d = Math.hypot(dx * 1.2, dy);
    if (d > r + 0.9) return;
    const lit = dx * lx + dy * ly;
    out.c = d > r ? OUTLINE5 : lit < -0.3 ? st[3] : lit > 0.5 ? st[1] : st[2];
    out.a = fade;
  });
}
function create21(o) {
  const C = fit(o.palette, 8), R = new Rng(o.seed), s0 = hex(o.stone);
  const st = [scale(s0, 0.5), scale(s0, 0.75), s0, mix(scale(s0, 1.4), WHITE, 0.1)], dust = mix(s0, hex("#8a8094"), 0.4);
  const ps = new Particles({ rng: R, ground: () => 0, sparks: [WHITE, C[6], C[5], C[3]] });
  const chips = new Bits({ ground: () => 0 }), lights = new Lights();
  const cracks3 = Array.from({ length: 7 }, (_, i) => {
    const a = 0.12 + i / 6 * (Math.PI - 0.24) + R.range(-0.12, 0.12), L5 = R.range(30, 54) * (Math.abs(Math.sin(a)) > 0.7 ? 0.6 : 1);
    const pts = bolt(R, 0, 0, Math.cos(a) * L5, Math.sin(a) * L5, { jag: 0.28, depth: 4 }).map(([x, z]) => [x, z * SY5]);
    const fork = pts.length > 6 ? bolt(R, ...pts[Math.floor(pts.length * 0.5)], pts[Math.floor(pts.length * 0.5)][0] + Math.cos(a + R.sign() * 0.7) * L5 * 0.35, pts[Math.floor(pts.length * 0.5)][1] + Math.sin(a + R.sign() * 0.7) * L5 * 0.35 * SY5, { jag: 0.3, depth: 3 }) : null;
    return { pts, fork, L: L5, cool: R.range(1.6, 2.1) };
  });
  let t = 0, hit = false;
  const tipY = (tt) => lerp(TOP3 - 6, 0, ease.inCubic(seg(tt, MARK3, HIT3)));
  function hammer(p) {
    if (t < MARK3 || t >= HIT3 + 0.06) return;
    const y1 = t >= HIT3 ? 0 : tipY(t), y0 = Math.max(TOP3 + 5, y1 - LEN * (t >= HIT3 ? 1 - (t - HIT3) / 0.06 : 1)), white = t >= HIT3;
    if (y1 < TOP3 + 12) return;
    for (const [dx, k] of [[-5, 0.6], [-2, 0.9], [2, 0.8], [5, 0.5]]) if (y0 > TOP3 + 2) p.line(dx, Math.max(TOP3, y0 - 70), dx, y0, (u) => u > 0.7 ? C[6] : C[4], (u) => u * k);
    if (y1 - 3 > y0) p.beam(0, y0, 0, y1 - 3, 9, (u, v) => white || v < 0.35 ? WHITE : v < 0.7 ? C[6] : C[5]);
    p.beam(0, y1 - 6, 0, y1 - 1, 13, (u, v) => v < 0.6 || white ? WHITE : C[6]);
    p.glowLine(0, y0 + 10, 0, y1, 16, C[5], 0.6);
    p.glow(0, y1 - 4, Math.min(22, y1 - TOP3 - 6), WHITE, 0.5);
  }
  function crack(p) {
    if (t < HIT3) return;
    const grow = ease.outCubic(seg(t, HIT3, HIT3 + 0.1));
    for (const c of cracks3) {
      for (const path2 of c.fork ? [c.pts, c.fork] : [c.pts]) {
        const n = Math.max(1, Math.round((path2.length - 1) * grow));
        for (let i = 0; i < n; i++) {
          const [x0, y0] = path2[i], [x1, y1] = path2[i + 1], d = Math.hypot(x0, y0 / SY5) / c.L, heat2 = clamp(1 - (t - HIT3) / c.cool - d * 0.5);
          if (heat2 <= 0) continue;
          const col = heat2 > 0.85 ? WHITE : heat2 > 0.65 ? C[6] : heat2 > 0.45 ? C[5] : heat2 > 0.3 ? C[4] : heat2 > 0.18 ? C[3] : C[2];
          p.line(x0, y0, x1, y1, col, heat2 < 0.12 ? heat2 / 0.12 : 1);
          if (d < 0.45 && path2 === c.pts) p.line(x0, y0 + 1, x1, y1 + 1, heat2 > 0.5 ? C[4] : C[2], heat2 < 0.12 ? heat2 / 0.12 : 1);
          if (i % 2 === 0) p.glow(x0, y0, 10, C[4], 0.45 * heat2);
        }
      }
    }
    const h = clamp(1 - (t - HIT3) / 1.6);
    if (h > 0) {
      oval(p, 0, 0, 5, 1.6, h > 0.6 ? WHITE : h > 0.3 ? C[5] : C[3], Math.min(1, h * 3));
      p.glow(0, 0, 18, C[4], 0.45 * h);
    }
  }
  return {
    update(dt) {
      t += dt;
      if (t < MARK3 && R.chance(0.25)) ps.spawn(P.STAR, R.range(-10, 10), -R.range(0, 18), 0, -R.range(4, 12), R.range(0.2, 0.4), R.chance(0.5) ? WHITE : C[6], R.range(0.5, 1.2));
      if (t > MARK3 && t < HIT3 && tipY(t) > TOP3 + 50 && R.chance(0.6)) ps.spawn(P.MOTE, R.sign() * R.range(4, 7), tipY(t) - R.range(4, 30), R.range(-20, 20), -R.range(10, 40), R.range(0.15, 0.3), C[6], 0.7);
      if (!hit && t >= HIT3) {
        hit = true;
        lights.add(0, -24, 92, C[5], 1, 0.6);
        lights.add(0, -8, 40, WHITE, 0.9, 0.12);
        for (let i = 0; i < 60; i++) {
          const a = -Math.PI / 2 + R.range(-1.25, 1.25), sp = R.range(110, 280);
          ps.spawn(P.SPARK, R.range(-3, 3), -2, Math.cos(a) * sp, Math.sin(a) * sp, R.range(0.25, 0.75));
        }
        for (let i = 0; i < 16; i++) {
          const a = -Math.PI / 2 + R.range(-1, 1), sp = R.range(60, 160);
          ps.spawn(P.STAR, R.range(-4, 4), -4, Math.cos(a) * sp, Math.sin(a) * sp, R.range(0.4, 0.9), R.chance(0.5) ? WHITE : C[6], R.range(0.8, 2.4));
        }
        for (let i = 0; i < 14; i++) {
          const a = -Math.PI / 2 + R.range(-1.2, 1.2), sp = R.range(90, 230);
          chips.add({ kind: B.CHUNK, x: R.range(-5, 5), y: -2, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 1, drag: 0.4, bounce: 0.35, life: R.range(1.2, 1.8), a: R.range(0, TAU), va: R.range(-14, 14), s: R.int(1, 3) });
        }
        for (let i = 0; i < 34; i++) {
          const a = -Math.PI / 2 + R.range(-1, 1), sp = R.range(60, 220);
          ps.spawn(P.GRIT, R.range(-4, 4), -1, Math.cos(a) * sp, Math.sin(a) * sp, R.range(0.9, 1.5), R.pick(st.slice(1)), R.chance(0.4) ? 2 : 1);
        }
        for (let i = 0; i < 9; i++) {
          const s = R.sign();
          ps.spawn(P.SMOKE, s * R.range(2, 10), -R.range(1, 4), s * R.range(50, 130), -R.range(2, 12), R.range(0.7, 1.2), mix(dust, C[4], 0.18), R.range(3.5, 6), R.range(0, 0.06), PF.BIG);
        }
        for (let i = 0; i < 4; i++) ps.spawn(P.SMOKE, R.range(-4, 4), -R.range(2, 8), R.range(-8, 8), -R.range(20, 45), R.range(1.2, 1.8), mix(dust, C[5], 0.25), R.range(4, 6), R.range(0.05, 0.3));
      }
      if (t > HIT3 && t < HIT3 + 1.3 && R.chance(0.5)) {
        const c = R.pick(cracks3), q = R.pick(c.pts);
        if (R.chance(0.75)) ps.spawn(P.EMBER, q[0], q[1] - 1, R.range(-8, 8), -R.range(15, 35), R.range(0.5, 0.9), C[5]);
        else ps.spawn(P.STAR, q[0], q[1] - 2, 0, -R.range(4, 12), R.range(0.3, 0.6), R.chance(0.5) ? WHITE : C[6], R.range(0.8, 1.8));
      }
      chips.update(dt);
      ps.update(dt);
      lights.update(dt);
    },
    drawBack(p) {
      crack(p);
      ps.draw(p, "back");
      const k = seg(t, HIT3, HIT3 + 0.42);
      if (t >= HIT3 && k < 1) band(p, 0, 0, 6 + 84 * ease.outCubic(k), SY5 * 0.8, Math.max(1, 5 * (1 - k)), 1.15 - k, C.slice(3), (g) => Math.sin(g) < 0, k < 0.12);
    },
    draw(p) {
      if (t < HIT3) {
        const u = seg(t, 0, MARK3), k2 = smooth(0, 0.08, t), spin = t * 3, rr = lerp(26, 8, ease.inOutCubic(u));
        oval(p, 0, 0, rr, rr * SY5, (g) => Math.sin(g * 4 + spin) > 0 ? WHITE : C[5], k2 * (0.65 + 0.35 * Math.sin(t * 40)));
        oval(p, 0, 1, rr, rr * SY5, C[3], k2 * 0.6, (g) => Math.sin(g) > 0);
        const L5 = (3 + 8 * ease.outBack(clamp(t / 0.2), 2)) * (t > MARK3 ? 1 + 0.6 * seg(t, MARK3, HIT3) : 1);
        for (let i = 0; i < 4; i++) {
          const a = spin * 0.3 + i * Math.PI / 2, len2 = i % 2 ? L5 * 0.6 : L5;
          p.line(0, -2, Math.cos(a) * len2, -2 + Math.sin(a) * len2, (v) => v < 0.4 ? WHITE : C[5], (v) => 1.2 - v);
        }
        p.px(0, -2, WHITE);
        p.glow(0, -2, 14 + 10 * u, C[5], 0.5 * k2);
        p.glowLine(0, TOP3 + 6, 0, -2, 5, C[4], 0.12 * u);
      }
      hammer(p);
      const ai = seg(t, HIT3 + 0.04, HIT3 + 0.55);
      if (t > HIT3 + 0.04 && ai < 1) {
        const w = 1 + 4 * Math.pow(1 - ai, 2);
        p.beam(0, TOP3 + 4, 0, -4, w, (u, v) => v < 0.5 ? WHITE : C[5], (u) => (0.3 + 0.7 * u) * (1 - ai * 0.5));
        p.glowLine(0, TOP3 + 16, 0, -6, 10, C[5], 0.4 * (1 - ai));
      }
      const k = seg(t, HIT3, HIT3 + 0.42);
      if (t >= HIT3 && k < 1) band(p, 0, 0, 6 + 84 * ease.outCubic(k), SY5 * 0.8, Math.max(1, 5 * (1 - k)), 1.15 - k, C.slice(3), (g) => Math.sin(g) >= 0, k < 0.12);
      const d = seg(t, HIT3, HIT3 + 0.28);
      if (t >= HIT3 && d < 1) {
        const r = 8 + 40 * ease.outCubic(d);
        p.arc(0, 0, r, Math.max(1, 3 * (1 - d)), Math.PI, TAU, (u, v) => d < 0.2 || v > 0.6 ? WHITE : C[5], 1.1 - d);
        for (let g = Math.PI * 1.1; g < TAU - 0.2; g += 0.5) p.glow(Math.cos(g) * r, Math.sin(g) * r, 8, C[5], 0.3 * (1 - d));
      }
      if (t >= HIT3 && t < HIT3 + 0.07) {
        p.circle(0, -6, 16, WHITE);
        p.circle(0, -6, 19, C[6], 0.6);
      }
      for (const b of chips.list) chip(p, b, st);
      ps.draw(p, "front");
      if (t >= HIT3 && t < HIT3 + 0.25) sparkle(p, 0, -8, 16 * (1 - (t - HIT3) / 0.25), WHITE, C[5], 0.7);
      lights.draw(p);
    }
  };
}

// vendor/pixelfx/src/fx/arcane/star-fall.js
var star_fall_exports = {};
__export(star_fall_exports, {
  create: () => create22,
  meta: () => meta35
});
var N5 = 11;
var SPREAD2 = 46;
var H2 = 124;
var SLANT = 0.38;
var TRAIL = 0.17;
var meta35 = {
  name: "Star fall",
  desc: "Stars streak down on long trails across an area, each landing with a white flash, a ring across the floor and a kick of sparks.",
  tags: ["arcane", "star", "meteor", "rain", "aoe", "magic", "ground", "one-shot"],
  size: [232, 172],
  origin: [124, 150],
  duration: 2.5,
  loop: false,
  fps: 30,
  bg: "ground",
  options: { palette: PAL.arcane, seed: 13 }
};
function create22(o) {
  const C = fit(o.palette, 8), R = new Rng(o.seed);
  const ps = new Particles({ rng: R, ground: () => 0, sparks: [WHITE, C[6], C[5], C[4]] }), lights = new Lights();
  const xs = Array.from({ length: N5 }, (_, i) => -SPREAD2 + (i + R.range(0.2, 0.8)) * 2 * SPREAD2 / N5);
  for (let i = N5 - 1; i > 0; i--) {
    const j = R.int(0, i);
    [xs[i], xs[j]] = [xs[j], xs[i]];
  }
  const stars = xs.map((x, i) => {
    const y = R.range(-3, 2), h = H2 * R.range(0.85, 1);
    return { x, y, sx: x - h * SLANT, sy: y - h, t0: 0.04 + i * 0.105 + R.range(0, 0.05), T: R.range(0.3, 0.4), landed: false, big: R.chance(0.35), ph: R.range(0, TAU) };
  });
  const hits = [];
  let t = 0;
  const at3 = (s, tt) => {
    const q = clamp((tt - s.t0) / s.T), e = q * (0.35 + 0.65 * q);
    return [s.sx + (s.x - s.sx) * e, s.sy + (s.y - s.sy) * e, q];
  };
  function star2(p, s) {
    const [x, y, q] = at3(s, t);
    const n = 20;
    for (let k = n; k >= 1; k--) {
      const [ax, ay] = at3(s, t - k * TRAIL / n), [bx, by] = at3(s, t - (k - 1) * TRAIL / n), u = k / n;
      if (t - k * TRAIL / n < s.t0) continue;
      const c = u < 0.15 ? WHITE : u < 0.4 ? C[6] : u < 0.7 ? C[5] : C[4];
      if (u < (s.big ? 0.55 : 0.35)) p.line(ax + 1, ay, bx + 1, by, u < 0.2 ? C[6] : C[5], 1.1 - u * 1.4);
      p.line(ax, ay, bx, by, c, 1.3 - u);
      if (k % 3 === 0) p.glow(ax, ay, 7 * (1 - u) + 2, C[5], 0.3 * (1 - u));
    }
    if (s.big) flare(p, x, y, 7 + 1.5 * Math.sin(t * 40 + s.ph), 0.8, C);
    else sparkle(p, x, y, 3.5 + Math.sin(t * 40 + s.ph), C[6], C[5], 0.6);
    p.circle(x, y, s.big ? 1.6 : 1.1, WHITE);
    p.glow(x, y, s.big ? 18 : 13, C[5], 0.6);
    p.glow(x, y, 5, WHITE, 0.35);
    return q;
  }
  function hit(p, h, far2) {
    const k = (t - h.t) / 0.45;
    if (k < 0 || k >= 1) return;
    band(p, h.x, h.y, 3 + (h.big ? 22 : 16) * ease.outCubic(k), 0.26, Math.max(1, 2.5 * (1 - k)), 1.15 - k, [C[3], C[5], C[6], WHITE], (g) => Math.sin(g) < 0 === far2, k < 0.2);
  }
  return {
    update(dt) {
      t += dt;
      for (const s of stars) {
        if (t < s.t0 || s.landed) continue;
        const [x, y, q] = at3(s, t);
        if (R.chance(0.55)) ps.spawn(P.STAR, x + R.range(-1.5, 1.5), y + R.range(-1.5, 1.5), R.range(-12, 12), R.range(-8, 4), R.range(0.35, 0.7), R.pick([WHITE, C[6], C[5]]), R.chance(0.7) ? R.range(0.4, 0.9) : R.range(1.2, 1.8));
        if (q >= 1) {
          s.landed = true;
          hits.push({ x: s.x, y: s.y, t, big: s.big });
          lights.add(s.x, s.y - 12, s.big ? 46 : 38, C[5], 0.9, 0.32);
          lights.add(s.x, s.y - 3, 16, WHITE, 0.8, 0.08);
          for (let i = 0; i < (s.big ? 14 : 9); i++) {
            const a = -Math.PI / 2 + R.range(-1.35, 1.35), sp = R.range(50, 150);
            ps.spawn(P.SPARK, s.x, Math.min(-1, s.y - 1), Math.cos(a) * sp, Math.sin(a) * sp, R.range(0.2, 0.5));
          }
          for (let i = 0; i < 4; i++) ps.spawn(P.STAR, s.x + R.range(-4, 4), s.y - R.range(2, 8), R.range(-15, 15), -R.range(10, 35), R.range(0.4, 0.8), R.pick([WHITE, C[6]]), R.range(0.8, 2));
        }
      }
      ps.update(dt);
      lights.update(dt);
    },
    drawBack(p) {
      const k = clamp(t / 0.3) * (1 - clamp((t - 1.7) / 0.7));
      if (k > 0) for (const x of [-36, 0, 36]) p.glow(x, -1, 40, C[4], 0.14 * k);
      for (const h of hits) hit(p, h, true);
      for (const h of hits) {
        const k2 = 1 - (t - h.t) / 0.7;
        if (k2 <= 0) continue;
        p.dot(h.x, h.y, k2 > 0.6 ? WHITE : C[6], k2 * 1.5);
        for (const dx of [-1, 1]) p.dot(h.x + dx, h.y, C[5], k2 * 1.2);
        p.glow(h.x, h.y - 1, 10, C[5], 0.35 * k2);
      }
      ps.draw(p, "back");
    },
    draw(p) {
      for (const s of stars) if (t >= s.t0 && !s.landed) star2(p, s);
      for (const h of hits) {
        hit(p, h, false);
        const k = (t - h.t) / 0.22;
        if (k < 0 || k >= 1) continue;
        if (k < 0.35) p.circle(h.x, h.y - 2, 5 * (1 - k / 0.35) + 1, WHITE);
        flare(p, h.x, h.y - 2, (h.big ? 16 : 12) * Math.pow(1 - k, 1.5) + 2, 1 - k, C);
      }
      ps.draw(p, "front");
      lights.draw(p);
    }
  };
}

// vendor/pixelfx/src/fx/nature/quake.js
var quake_exports = {};
__export(quake_exports, {
  create: () => create23,
  meta: () => meta36
});
var meta36 = {
  name: "Quake",
  desc: "The ground jolts three times: a rift tears out along the floor glowing deep inside, slabs of floor heave up and drop back askew, pebbles hop and dust bursts out of the split.",
  tags: ["nature", "earth", "quake", "rift", "aoe", "ground", "one-shot"],
  size: [288, 104],
  origin: [144, 88],
  duration: 3.1,
  loop: false,
  fps: 30,
  bg: "ground",
  options: {
    palette: ["#0e0c14", "#1a1724", "#211d2d", "#2b2639", "#3a3450", "#4a4263", "#6a6088", "#8e86a8"],
    glow: ["#4a1a0c", "#a8401a", "#ff8a2a", "#ffd27a", "#fff4d0"],
    reach: 118,
    seed: 12
  }
};
var JOLTS = [0.06, 0.5, 0.92];
var CLOSE = 2.2;
function create23(o) {
  const S = fit(o.palette, 8), G3 = fit(o.glow, 5), R = new Rng(o.seed), floor = () => 0, REACH2 = o.reach;
  const DUST3 = mix(S[6], hex("#8c8494"), 0.4), DUST22 = mix(S[5], hex("#6c6474"), 0.35);
  const ps = new Particles({ rng: R, ground: floor, sparks: [G3[4], G3[3], G3[2], G3[1]] });
  const bits = new Bits({ ground: floor }), lights = new Lights();
  const rift = [];
  for (let x = -REACH2; x <= REACH2; x += R.range(2.5, 5)) rift.push([x, R.int(0, 2)]);
  const slabs = [];
  for (let x = -REACH2 + 8; x < REACH2 - 6; x += R.range(12, 17)) slabs.push({ x: x + R.range(-2, 2), y: 0, vy: 0, a: 0, va: 0, rest: true, s: R.range(4.5, 6), side: R.sign(), pts: [[-1, -0.38], [1, -0.42], [1.02, 0.4], [-0.98, 0.38]] });
  let t = 0, j = 0;
  const open = () => ease.outCubic(clamp((t - JOLTS[0]) / 0.45)) * REACH2 * (0.55 + 0.45 * smooth(JOLTS[1], JOLTS[1] + 0.3, t));
  const gap = (x) => (1 - smooth(CLOSE, CLOSE + 0.5, t)) * (1 + 2.6 * (1 - Math.abs(x) / REACH2)) * (0.6 + 0.4 * smooth(JOLTS[1], JOLTS[2] + 0.2, t));
  const heat2 = () => smooth(0, 0.3, t) * (1 - smooth(1.4, CLOSE + 0.3, t)) * (0.8 + 0.2 * Math.sin(t * 17));
  const shake = () => JOLTS.reduce((s, tj, i) => t > tj ? s + Math.exp(-(t - tj) * 9) * Math.sin((t - tj) * 80) * (1.6 - i * 0.3) : s, 0);
  return {
    update(dt) {
      t += dt;
      const f = Math.min(1, dt * 120);
      while (j < JOLTS.length && t >= JOLTS[j]) {
        const k = 1 - j * 0.2, L5 = open() + 10;
        j++;
        lights.add(0, -2, 60, G3[2], 0.5 * k, 0.5);
        lights.add(0, -2, 26, WHITE, 0.4 * k, 0.07);
        for (const s of slabs) {
          const d = Math.abs(s.x) / REACH2;
          if (Math.abs(s.x) > L5 || R.chance(0.25 + d * 0.3)) continue;
          s.rest = false, s.vy = -R.range(70, 170) * k * (1 - d * 0.5), s.va = s.side * R.range(3, 8);
        }
        for (let i = 0; i < 70 * k; i++) {
          const x = R.range(-L5, L5), a = -Math.PI / 2 + R.range(-0.6, 0.6), sp = R.range(40, 200) * k;
          ps.spawn(P.GRIT, x, -1, Math.cos(a) * sp, Math.sin(a) * sp, R.range(0.6, 1.2), R.pick([S[7], S[6], S[5], S[4]]), R.chance(0.35) ? 2 : 1);
        }
        for (let i = 0; i < 8 * k; i++) {
          const x = R.range(-L5, L5) * 0.8, a = -Math.PI / 2 + R.range(-0.9, 0.9), sp = R.range(100, 230) * k;
          bits.add({ kind: B.CHUNK, x, y: -2, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 1, drag: 0.5, bounce: 0.3, life: Math.min(R.range(1.1, 1.6), meta36.duration - 0.1 - t), a: R.range(0, TAU), va: R.range(-14, 14), s: R.range(1.6, 3.2), pts: stoneShape(R) });
        }
        for (let i = 0; i < 14 * k; i++) {
          const x = R.range(-L5, L5) * 0.9;
          ps.spawn(P.SMOKE, x, -R.range(1, 4), R.range(-40, 40), -R.range(15, 55) * k, R.range(1, 1.7), R.chance(0.5) ? DUST3 : DUST22, R.range(4, 7) * k, R.range(0, 0.15), PF.BIG);
        }
        for (let i = 0; i < 10 * k; i++) {
          const x = R.range(-L5, L5) * 0.7, a = -Math.PI / 2 + R.range(-1, 1), sp = R.range(120, 300);
          ps.spawn(P.SPARK, x, -1, Math.cos(a) * sp, Math.sin(a) * sp, R.range(0.12, 0.3));
        }
      }
      if (t > JOLTS[0] && t < CLOSE && R.chance(0.3 * f)) {
        const x = R.range(-1, 1) * open();
        ps.spawn(P.GRIT, x, -1, R.range(-20, 20), -R.range(20, 70), R.range(0.5, 0.8), R.pick([S[6], S[5]]), 1);
        if (R.chance(0.3)) ps.spawn(P.EMBER, x, -1, R.range(-10, 10), -R.range(20, 45), Math.min(R.range(0.6, 1.2), meta36.duration - 0.1 - t), G3[3], 1);
        if (R.chance(0.25)) ps.spawn(P.DUST, x, -1, R.range(-15, 15), -R.range(4, 14), R.range(0.5, 0.8), DUST22, R.range(2, 3.5));
      }
      for (const s of slabs) {
        if (s.rest) continue;
        s.vy += 950 * dt;
        s.y += s.vy * dt;
        s.a += s.va * dt;
        if (s.y >= 0 && s.vy > 0) {
          s.y = 0;
          s.a = clamp(s.a, -0.45, 0.45);
          if (s.vy > 160) s.vy *= -0.25, s.va *= -0.4;
          else {
            s.rest = true;
            for (let i = 0; i < 3; i++) ps.spawn(P.DUST, s.x + R.range(-5, 5), -0.5, R.sign() * R.range(10, 40), -R.range(2, 12), R.range(0.4, 0.7), DUST22, R.range(1.5, 3));
          }
        }
      }
      bits.update(dt);
      for (const b of bits.list)
        if (b.rest && !b.dusted) {
          b.dusted = true;
          ps.spawn(P.DUST, b.x, -0.5, R.sign() * R.range(8, 30), -R.range(2, 10), Math.min(R.range(0.3, 0.6), meta36.duration - 0.1 - t), DUST22, R.range(1.3, 2.4));
        }
      ps.update(dt);
      lights.update(dt);
    },
    drawBack(p) {
      const L5 = open(), hk = heat2(), jx = shake(), fade = 1 - smooth(CLOSE + 0.3, CLOSE + 0.7, t);
      if (t > JOLTS[0])
        for (let i = 1; i < rift.length; i++) {
          const [x0, d0] = rift[i - 1], [x1, d1] = rift[i];
          if (Math.abs(x0) > L5) continue;
          for (let x = Math.ceil(x0); x < x1; x++) {
            const u = (x - x0) / (x1 - x0), d = Math.round(d0 + (d1 - d0) * u), w = gap(x), X = x + jx;
            if (w < 0.4) {
              p.dot(X, d, S[1], fade);
              continue;
            }
            p.dot(X, d - 1, S[6], fade);
            const deep = rand(Math.floor(x / 3), 41) + (w - 1.5) * 0.35, hot = hk * clamp(deep - 0.35, 0, 1) * 1.6;
            for (let y = 0; y < w; y++) p.dot(X, d + y, y > w / 2 - 1 && hot > 0.25 ? hot > 0.9 && rand(x, Math.floor(t * 12)) < 0.6 ? G3[3] : G3[2] : y > w / 2 - 1 && hot > 0.08 ? G3[1] : S[0], fade);
            p.dot(X, d + Math.ceil(w), S[2], fade);
          }
          if (i % 3 === 0 && hk > 0) p.glow(x1 + jx, d1 + 1, 9, G3[2], 0.35 * hk * (1 - Math.abs(x1) / (REACH2 * 1.2)));
        }
      ps.draw(p, "back");
    },
    draw(p) {
      const jx = shake(), sink = smooth(CLOSE, CLOSE + 0.6, t);
      for (const s of slabs) if (!(s.rest && s.a === 0 && s.y === 0) && sink < 1) drawRock(p, s.x + jx, s.y - 1.5 + sink * 4, s.s, s.a, s.pts, S, 1 - sink);
      for (const b of bits.list) drawRock(p, b.x, b.y, b.s, b.a, b.pts, S, Math.min(1, b.life / 0.4));
      ps.draw(p, "front");
      lights.draw(p);
    }
  };
}

// vendor/pixelfx/src/fx/nature/earth-spike.js
var earth_spike_exports = {};
__export(earth_spike_exports, {
  create: () => create24,
  meta: () => meta37
});
var meta37 = {
  name: "Earth spike",
  desc: "The floor cracks with light and heaves, a faceted stone spike rams up with two side shards in a burst of chips, grit and dust; rubble rains, then it splits and crumbles.",
  tags: ["nature", "earth", "stone", "spike", "ground", "attack", "one-shot"],
  size: [272, 150],
  origin: [136, 132],
  duration: 3.4,
  loop: false,
  fps: 30,
  bg: "ground",
  options: {
    palette: ["#120c0c", "#251917", "#3b2a24", "#553d31", "#715440", "#8f6e52", "#b8966e", "#e6d0a8"],
    glow: ["#4a1a0c", "#a8401a", "#ff8a2a", "#ffd27a", "#fff4d0"],
    height: 62,
    seed: 5
  }
};
var UP = 0.34;
var RISE2 = 0.09;
var CRACK2 = 1.18;
var SPLIT = 1.5;
var PART2 = 0.1;
var FALL2 = 0.42;
var SINK = 0.55;
function create24(o) {
  const S = fit(o.palette, 8), G3 = fit(o.glow, 5), R = new Rng(o.seed), floor = () => 0, H4 = o.height;
  const DUST3 = mix(S[6], hex("#8c8494"), 0.45), DUST22 = mix(S[5], hex("#6c6474"), 0.4);
  const ps = new Particles({ rng: R, ground: floor, sparks: [G3[4], G3[3], G3[2], G3[1]] });
  const bits = new Bits({ ground: floor }), lights = new Lights();
  const spikes = [
    { x: -H4 * 0.17, H: H4 * 0.52, w: H4 * 0.22, lean: -H4 * R.range(0.13, 0.18), at: UP + 0.045, split: SPLIT - 0.1, back: true },
    { x: H4 * 0.18, H: H4 * 0.4, w: H4 * 0.2, lean: H4 * R.range(0.11, 0.15), at: UP + 0.085, split: SPLIT + 0.08, back: false },
    { x: 0, H: H4, w: H4 * 0.36, lean: R.range(-2, 2), at: UP, split: SPLIT, back: false, main: true }
  ];
  for (const s of spikes) {
    s.look = spikeLook(R);
    s.cracks = [spikeCrack(R, R.range(0.04, 0.16), R.range(-0.6, -0.1), 1), spikeCrack(R, R.range(0.22, 0.4), R.range(0.1, 0.6), -1), spikeCrack(R, R.range(0.42, 0.58), R.range(-0.4, 0.4), R.sign())];
    s.up = s.split0 = false;
    s.cut = R.range(0.24, 0.32);
    s.top = 1;
  }
  const cracks3 = [floorCrack(R, -1, R.range(34, 44)), floorCrack(R, 1, R.range(34, 44)), floorCrack(R, -1, R.range(14, 20)), floorCrack(R, 1, R.range(14, 20))];
  const slabs = [-1, 1].map((sd) => ({ sd, x: sd * R.range(13, 16), pts: [[-1.2, -0.32], [1.1, -0.42], [1.2, 0.36], [-1.1, 0.4]], s: R.range(5.5, 7), a: sd * R.range(0.45, 0.65) }));
  const rock5 = (b) => bits.add({ ...b, pts: stoneShape(R) });
  let t = 0;
  const grown = (s) => t < s.at ? 0 : ease.outBack(clamp((t - s.at) / RISE2), 2.2);
  const open = () => ease.outCubic(clamp((t - 0.02) / 0.24));
  const heat2 = () => t < UP ? smooth(0, UP, t) : 1 - smooth(UP, UP + 0.9, t);
  const gap = (s) => smooth(s.split, s.split + PART2, t) * (s.main ? 3 : 2);
  const tip = (s) => smooth(s.split, s.split + PART2 + FALL2, t) * 0.12 * s.H;
  const topAt = (s) => lerp(1, s.cut, ease.inQuad(clamp((t - s.split - 0.04) / FALL2)));
  const erupt = (s) => {
    const k = s.H / H4;
    lights.add(s.x, -s.H * 0.4, 30 * k + 14, WHITE, 0.5 * k + 0.1, 0.1);
    lights.add(s.x, -10, 60 * k + 20, G3[2], 0.34 * k, 0.5);
    for (let i = 0; i < Math.round(16 * k) + 3; i++) {
      const a = -Math.PI / 2 + R.range(-1.1, 1.1), sp = R.range(140, 360) * (0.6 + 0.4 * k);
      rock5({ kind: B.CHUNK, x: s.x + R.range(-s.w / 3, s.w / 3), y: -R.range(1, 6), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 1, drag: 0.35, bounce: 0.32, life: R.range(1.4, 2.4), a: R.range(0, TAU), va: R.range(-14, 14), s: R.range(1.6, 3.8) * (0.6 + 0.4 * k) });
    }
    for (let i = 0; i < Math.round(55 * k) + 10; i++) {
      const u = R.range(-1, 1), a = -Math.PI / 2 + u * 0.9, sp = R.range(90, 330) * (1 - 0.35 * Math.abs(u));
      ps.spawn(P.GRIT, s.x + u * s.w * 0.4, -1, Math.cos(a) * sp, Math.sin(a) * sp, R.range(1, 2), R.pick([S[6], S[5], S[4], S[4], S[3]]), R.chance(0.4) ? 2 : 1);
    }
    for (let i = 0; i < Math.round(9 * k) + 2; i++) {
      const a = -Math.PI / 2 + R.range(-1.2, 1.2), sp = R.range(160, 380);
      ps.spawn(P.SPARK, s.x, -R.range(2, 10), Math.cos(a) * sp, Math.sin(a) * sp, R.range(0.15, 0.4));
    }
    for (let i = 0; i < Math.round(10 * k) + 3; i++) {
      const sd = R.sign();
      ps.spawn(P.SMOKE, s.x + sd * R.range(2, 10), -R.range(1, 4), sd * R.range(50, 170) * (0.5 + 0.5 * k), -R.range(3, 16), R.range(0.9, 1.6), R.chance(0.5) ? DUST3 : DUST22, R.range(3, 5.5) * (0.6 + 0.4 * k), R.range(0, 0.05), PF.BIG);
    }
    for (let i = 0; i < Math.round(14 * k) + 4; i++) {
      const sd = R.sign();
      ps.spawn(P.DUST, s.x + sd * R.range(0, 8), -R.range(0, 3), sd * R.range(40, 160), -R.range(2, 20), R.range(0.5, 1), R.chance(0.5) ? DUST3 : DUST22, R.range(1.5, 3.2));
    }
    for (let i = 0; i < Math.round(3 * k) + 1; i++)
      ps.spawn(P.SMOKE, s.x + R.range(-6, 6), -R.range(2, 12), R.range(-20, 20), -R.range(15, 45), R.range(1, 1.6), DUST3, R.range(4, 6) * k + 2, R.range(0.02, 0.12), PF.BIG);
    if (s.main) {
      for (let i = 0; i < 3; i++) ps.spawn(P.STAR, s.x + R.range(-5, 5), -R.range(10, s.H * 0.9), 0, -3, R.range(0.25, 0.5), S[7], R.range(1, 2.2), R.range(0.1, 0.4));
      for (let i = 0; i < 14; i++) ps.spawn(P.GRIT, R.range(-60, 60), -R.range(110, 125), R.range(-15, 15), R.range(10, 60), R.range(1.2, 1.8), R.pick([S[5], S[4], S[3]]), R.chance(0.35) ? 2 : 1, R.range(0.25, 0.9));
    }
  };
  const crumble = (s, u0, u1) => {
    const g = gap(s), lean = s.lean, tp = tip(s);
    for (const half of [-1, 1]) {
      const u = (u0 + u1) / 2, hw = s.w / 2 * Math.pow(1 - u, 0.85), x = s.x + lean * u + half * (g / 2 + hw * 0.45 + tp * u), y = -u * s.H;
      if (hw < 0.8 && half > 0) continue;
      rock5({ kind: B.CHUNK, x, y, vx: half * R.range(8, 40) + lean * 0.6, vy: -R.range(0, 50), g: 1, drag: 0.3, bounce: 0.3, life: Math.min(R.range(1.1, 1.6), meta37.duration - 0.15 - t), a: R.range(0, TAU), va: R.range(-8, 8), s: clamp(hw * 0.62, 1.6, 4.8) });
      for (let i = 0; i < 3; i++) ps.spawn(P.GRIT, x + R.range(-2, 2), y + R.range(-2, 2), half * R.range(5, 45), -R.range(10, 70), R.range(0.9, 1.6), R.pick([S[6], S[5], S[4], S[3]]), R.chance(0.35) ? 2 : 1);
    }
    if (R.chance(0.5)) ps.spawn(P.DUST, s.x + lean * u1 + R.range(-4, 4), -u1 * s.H, R.sign() * R.range(15, 45), R.range(20, 60), R.range(0.35, 0.6), DUST3, R.range(2, 3.5));
  };
  const drawShard = (p, s) => {
    const g = grown(s);
    if (g <= 0) return;
    if (t < s.split) {
      const white = t - s.at < 0.04 || t > s.split - 0.045, crack = smooth(CRACK2 + (s.main ? 0 : 0.05), s.split - 0.03, t);
      const sw = (t - s.at) * 0.9 - 0.15, glint2 = sw > 0 && sw % 1.2 < 0.55 ? sw % 1.2 / 0.55 : -1;
      drawSpike(p, s.x, 0, s.H * g, s.w, s.lean * Math.min(1, g), s.look, S, { white, glint: glint2, cracks: s.cracks, crack, heat: smooth(CRACK2, s.split, t), glowRamp: G3 });
      return;
    }
    const top = topAt(s), gp = gap(s), tp = tip(s), sink = smooth(s.split + FALL2, s.split + FALL2 + SINK, t) * s.H * (s.cut + 0.06);
    if (sink >= s.H * (s.cut + 0.05)) return;
    for (const half of [-1, 1]) drawSpike(p, s.x + half * gp / 2, sink, s.H, s.w, s.lean + half * tp, s.look, S, { half, clip: top, floor: 0, cracks: s.cracks, crack: 1, heat: 1 - smooth(s.split, s.split + 0.45, t), glowRamp: G3 });
  };
  return {
    update(dt) {
      t += dt;
      const f = Math.min(1, dt * 120);
      if (t < UP) {
        const L5 = open();
        for (const c of cracks3)
          if (R.chance(0.35 * f)) {
            const q = c[Math.min(c.length - 1, Math.floor(R.range(0, L5) * c.length))];
            ps.spawn(P.GRIT, q[0], -1, R.range(-20, 20), -R.range(30, 110), R.range(0.5, 1), R.pick([S[5], S[4]]), 1);
            if (R.chance(0.25)) ps.spawn(P.DUST, q[0], -1, R.range(-15, 15), -R.range(4, 14), R.range(0.3, 0.6), DUST22, R.range(1.5, 3));
          }
        if (t > 0.12 && R.chance(0.2 * f)) ps.spawn(P.DUST, R.sign() * R.range(10, 16), -R.range(1, 4), R.sign() * R.range(10, 30), -R.range(4, 12), R.range(0.4, 0.7), DUST22, R.range(2, 3.5));
      }
      for (const s of spikes) {
        if (!s.up && t >= s.at) s.up = true, erupt(s);
        if (!s.split0 && t >= s.split) {
          s.split0 = true;
          lights.add(s.x, -s.H * 0.5, 30, WHITE, 0.3, 0.08);
          ps.spawn(P.STAR, s.x + s.lean * 0.5, -s.H * 0.55, 0, -2, 0.3, S[7], 2.5);
        }
        if (t >= s.split) {
          const top = topAt(s);
          while (s.top - top > 0.045 || top <= s.cut + 1e-6 && s.top > s.cut + 1e-6) {
            const u1 = s.top, u0 = Math.max(top, s.top - 0.11);
            crumble(s, u0, u1);
            s.top = u0;
            if (u0 <= s.cut + 1e-6) break;
          }
        }
        if (t < s.split && t > CRACK2 && R.chance(0.12 * f)) {
          const u = R.range(0.1, 0.7);
          ps.spawn(P.GRIT, s.x + s.lean * u + R.range(-2, 2), -u * s.H, R.range(-15, 15), -R.range(0, 20), R.range(0.6, 1.1), R.pick([S[5], S[4]]), 1);
          if (R.chance(0.3)) ps.spawn(P.DUST, s.x + s.lean * u, -u * s.H, R.range(-10, 10), -R.range(2, 8), R.range(0.4, 0.7), DUST3, R.range(1.5, 2.5));
        }
        if (s.up && t < s.split && t > s.at + 0.2 && R.chance(0.05 * f)) {
          const u = R.range(0.2, 0.8), sd = R.sign();
          ps.spawn(P.GRIT, s.x + s.lean * u + sd * (s.w / 2) * (1 - u), -u * s.H, sd * R.range(10, 30), -R.range(0, 15), R.range(0.7, 1.2), R.pick([S[6], S[5]]), 1);
        }
        if (s.main && s.up && t < s.split && t > s.at + 0.25 && R.chance(0.03 * f))
          ps.spawn(P.STAR, s.x + R.range(-4, 2), -R.range(8, s.H * 0.85), 0, -2, R.range(0.25, 0.45), R.chance(0.5) ? S[7] : G3[3], R.range(0.8, 2));
        if (t > s.split + FALL2 && t < s.split + FALL2 + SINK * 0.8 && R.chance(0.15 * f))
          ps.spawn(P.DUST, s.x + R.range(-s.w / 2, s.w / 2), -R.range(0, 2), R.sign() * R.range(20, 60), -R.range(0, 5), R.range(0.4, 0.7), DUST22, R.range(1.5, 3));
      }
      bits.update(dt);
      for (const b of bits.list)
        if (b.rest && !b.dusted) {
          b.dusted = true;
          for (let i = 0; i < 2; i++) ps.spawn(P.DUST, b.x + R.range(-1.5, 1.5), -0.5, R.sign() * R.range(8, 35), -R.range(2, 14), R.range(0.3, 0.6), DUST22, R.range(1.3, 2.6));
        }
      ps.update(dt);
      lights.update(dt);
    },
    drawBack(p) {
      const L5 = open(), hk = heat2(), fade = 1 - smooth(meta37.duration - 1.1, meta37.duration - 0.3, t);
      for (const c of cracks3) {
        const m = Math.max(2, Math.ceil(c.length * L5));
        for (let k = 1; k < m; k++) {
          const [x0, y0] = c[k - 1], [x1, y1] = c[k];
          p.line(x0, y0 + 1, x1, y1 + 1, S[0], fade);
          p.line(x0, y0, x1, y1, hk > 0.65 ? G3[4] : hk > 0.35 ? G3[3] : hk > 0.12 ? G3[2] : hk > 0.03 ? G3[1] : S[1], fade);
          if (k % 2 === 0) p.glow(x1, y1, 6, G3[2], 0.3 * hk);
        }
      }
      if (hk > 0) p.glow(0, -3, 26, G3[2], 0.35 * hk);
      ps.draw(p, "back");
      for (const s of spikes) if (s.back) drawShard(p, s);
    },
    draw(p) {
      if (t < UP + 0.02) {
        const k = smooth(0.06, UP, t), hm = 8 * k, jx = Math.sin(t * 95) * 0.8 * k;
        if (hm > 0.6)
          p.shade(-16, -hm - 1, 16, 1, (x, y, out) => {
            const dx = (x - jx) / 15, dy = y / hm, d = dx * dx + dy * dy;
            if (y > 0.5 || d > 1.18) return;
            out.c = d > 1 ? S[0] : dy < -0.72 ? S[6] : dx < -0.3 ? S[5] : dx > 0.35 ? S[3] : S[4];
          });
      }
      if (t >= UP) {
        const sink = smooth(SPLIT + FALL2, SPLIT + FALL2 + SINK, t) * 7, a = 1 - smooth(SPLIT + FALL2, SPLIT + FALL2 + SINK, t);
        for (const sl of slabs) {
          const g = ease.outBack(clamp((t - UP) / 0.1), 2);
          if (a > 0) drawRock(p, sl.x, -1.5 + sink, sl.s * Math.min(1, g), sl.a * g, sl.pts, S, a, t - UP < 0.04);
        }
      }
      for (const s of spikes) if (!s.back) drawShard(p, s);
      const m0 = spikes[2], leak = smooth(CRACK2, SPLIT, t) * (1 - smooth(SPLIT, SPLIT + 0.5, t));
      if (leak > 0) p.glowLine(m0.x, -4, m0.x + m0.lean * 0.6, -m0.H * 0.6, 20, G3[2], 0.22 * leak);
      for (const b of bits.list) drawRock(p, b.x, b.y, b.s, b.a, b.pts, S, Math.min(1, b.life / 0.4));
      ps.draw(p, "front");
      const m = spikes[2], e = t - m.at;
      if (e > 0 && e < 0.2) {
        const g = ease.outBack(clamp(e / RISE2), 2.2);
        sparkle(p, m.x + m.lean, -m.H * g, 10 * (1 - e / 0.2), S[7], G3[3], 0.5);
        p.glowLine(m.x, 0, m.x + m.lean, -m.H * g, 10, G3[3], 0.3 * (1 - e / 0.2));
      }
      lights.draw(p);
    }
  };
}

// vendor/pixelfx/src/fx/melee/dagger-flurry.js
var dagger_flurry_exports = {};
__export(dagger_flurry_exports, {
  act: () => act11,
  create: () => create25,
  meta: () => meta38
});

// vendor/pixelfx/src/fx/melee/_lib.js
var swing = (o) => ({ cx: 0, cy: 0, R: 30, sy: 1, rot: 0, a0: 0, dir: 1, k: 0, ...o });
function through(x, y, th, dir, R, span, at3 = 0.55, extra = {}) {
  const a = th - dir * Math.PI / 2;
  return swing({ cx: x - Math.cos(a) * R, cy: y - Math.sin(a) * R, R, sy: 1, rot: 0, a0: a - dir * span * at3, dir, span, ...extra });
}
function onSwing(s, r, u) {
  const a = s.a0 + s.dir * u, lx = Math.cos(a) * r, ly = Math.sin(a) * r * s.sy - s.k * (s.R - r), c = Math.cos(s.rot), n = Math.sin(s.rot);
  return [s.cx + lx * c - ly * n, s.cy + lx * n + ly * c];
}
function travel2(s, u) {
  const [x0, y0] = onSwing(s, s.R, u), [x1, y1] = onSwing(s, s.R, u + 0.01), l = Math.hypot(x1 - x0, y1 - y0) || 1;
  return { x: x0, y: y0, dx: (x1 - x0) / l, dy: (y1 - y0) / l, a: s.a0 + s.dir * u };
}
function plane(s, x, y) {
  const c = Math.cos(s.rot), n = Math.sin(s.rot), dx = x - s.cx, dy = y - s.cy, lx = dx * c + dy * n, ly = -dx * n + dy * c;
  if (!s.k) return [Math.hypot(lx, ly / s.sy), Math.atan2(ly / s.sy, lx)];
  const m = ly + s.k * s.R, A2 = s.sy * s.sy - s.k * s.k, B3 = 2 * m * s.k, Cc = lx * lx * s.sy * s.sy + m * m;
  const r = (-B3 + Math.sqrt(B3 * B3 + 4 * A2 * Cc)) / (2 * A2);
  return [r, Math.atan2((m - s.k * r) / s.sy, lx)];
}
function smear(p, s, u0, u1, wMax, fn, half = 0, pad = 1) {
  if (u1 - u0 < 5e-3) return;
  const c = Math.cos(s.rot), n = Math.sin(s.rot), A2 = s.R + pad + 1, Bn = A2 * s.sy + s.k * (wMax + 2);
  const hx = Math.hypot(A2 * c, Bn * n) + 1, hy = Math.hypot(A2 * n, Bn * c) + 1, rIn = s.R - wMax - 1;
  const over = Math.abs(n) * A2 + s.k * (wMax + 2) + 2, y0 = half > 0 ? s.cy - over : s.cy - hy, y1 = half < 0 ? s.cy + over : s.cy + hy;
  p.shade(s.cx - hx, y0, s.cx + hx, y1, (x, y, out) => {
    const [r, a] = plane(s, x, y);
    if (r > s.R + pad || r < rIn) return;
    if (half && (Math.sin(a) < 0 ? -1 : 1) !== half) return;
    let u = s.dir * (a - s.a0) % TAU;
    if (u < 0) u += TAU;
    while (u < u0) u += TAU;
    if (u > u1) return;
    return fn(u, r, out, a);
  });
}
function trace2(p, s, r, u0, u1, c, a, half = 0, step = 0.6) {
  const du = step / Math.max(4, r);
  for (let u = u0; u <= u1; u += du) {
    const g = s.a0 + s.dir * u;
    if (half && (Math.sin(g) < 0 ? -1 : 1) !== half) continue;
    const [x, y] = onSwing(s, r, u), k = typeof a === "function" ? a(u) : a;
    if (k > 0) p.dot(x, y, typeof c === "function" ? c(u) : c, k);
  }
}
function glowAlong(p, s, r, u0, u1, rad, c, k, half = 0, step = 0.35) {
  for (let u = u0; u <= u1; u += step) {
    const g = s.a0 + s.dir * u;
    if (half && (Math.sin(g) < 0 ? -1 : 1) !== half) continue;
    const [x, y] = onSwing(s, r, u), kk = typeof k === "function" ? k(u) : k;
    if (kk > 4e-3) p.glow(x, y, rad, c, kk);
  }
}
function slash(p, s, t, half = 0) {
  const u = t - s.t0;
  if (u < 0) return;
  const R = s.ramp, n = R.length, life = s.sweep + s.hold + s.trail, hot = s.hot ?? 0;
  const head3 = ease.outExpo(clamp(u / s.sweep)), tail = smooth(s.sweep + s.hold, life, u), age = clamp(u / life);
  const U = s.span * head3, T = s.span * tail, W3 = s.W * (1 - tail * 0.55);
  if (tail < 1 && U - T > 0.01) {
    smear(p, s, T, U, W3, (uu, r, out) => {
      const v = (uu - T) / (U - T), w = W3 * Math.pow(Math.sin(Math.PI * Math.pow(v, s.lens ? 1 : 2.2)), s.lens ? 0.75 : 0.6);
      if (w < 0.35) return;
      const q = (s.R - r) / w;
      if (q < 0 || q > 1) return;
      const ci = q < 0.22 && age < 0.5 || q < hot * 0.7 ? 0 : Math.round(q * (n - 1) * 0.75 + age * 2.4 - v * 0.8 + 0.4 - hot * 3);
      out.c = R[n - 1 - clamp(ci, 0, n - 1)];
      out.a = Math.min(1, v / (s.lens ? 0.1 : 0.4));
    }, half);
    glowAlong(p, s, s.R - W3 * 0.4, T, U, 5 + W3, R[n - 3], (uu) => (0.22 + hot * 0.3) * (1 - age) * ((uu - T) / (U - T)), half, 0.3);
  }
  const th = 0.7 * (1 - clamp((u - s.sweep - s.hold) / (s.trail + 0.2)));
  if (tail > 0.02 && th > 0) trace2(p, s, s.R - 0.5, 0, T, R[2], (uu) => th * (0.4 + 0.6 * uu / s.span), half);
}
var slashEnd = (s) => travel2({ ...s, R: s.R - s.W * 0.3 }, s.span);
function shavings(ps, R, s, n, colors, from = 0.3) {
  for (let i = 0; i < n; i++) {
    const [x, y] = onSwing(s, s.R, s.span * R.range(from, 1)), ox = x - s.cx, oy = y - s.cy, l = Math.hypot(ox, oy) || 1, sp = R.range(30, 100);
    ps.spawn(P.MOTE, x, y, ox / l * sp, Math.min(25, oy / l * sp) - 10, R.range(0.25, 0.55), R.pick(colors), 0.6);
  }
}
var OUTLINE6 = hex("#1a1422");
function sliver(p, x, y, a, r, arc, c, k) {
  const n = Math.ceil(r * arc * 2.2);
  for (let j = 0; j <= n; j++) {
    const u = j / n - 0.5, th = a + u * arc, w = 1.4 * (1 - Math.abs(u) * 2);
    for (let o = -w * 0.5; o <= w * 0.5 + 0.01; o += 0.5) p.dot(x + Math.cos(th) * (r + o), y + Math.sin(th) * (r + o), c, k);
  }
}

// vendor/pixelfx/src/fx/melee/dagger-flurry.js
var meta38 = {
  name: "Dagger flurry",
  desc: "A flurry of small quick crescents at every angle in front of the fighter, each with a flick of sparks, finished by one big cut that glints and bursts.",
  tags: ["melee", "slash", "dagger", "combo", "flurry", "fast", "combat", "directional", "one-shot"],
  size: [148, 104],
  origin: [36, 86],
  duration: 0.95,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  options: {
    palette: ["#1b1630", "#3a2f63", "#6150a3", "#9480d8", "#c7b8f5", "#efe9ff", "#ffffff"],
    sparks: ["#ffffff", "#efe9ff", "#c7b8f5", "#9480d8"],
    seed: 12
  }
};
var BASE = { ...READY, weapon: "dagger", offWeapon: "dagger", sa: -0.5, sb: -0.9, crouch: 4, lean: 3, ffx: 11, fbx: -9, fx: 12, fy: -24, bx: 9, by: -24 };
var near = (fx, fy, sa, o = {}) => ({ ...BASE, fx, fy, sa, bx: 4, by: -24, sb: -1, ...o });
var far = (bx, by, sb, o = {}) => ({ ...BASE, bx, by, sb, fx: 1, fy: -23, sa: -1, ...o });
var act11 = {
  target: { x: 60 },
  poses: [
    [-0.4, { ...BASE, x: -4 }],
    [-0.14, { ...BASE, x: -6, lean: -2, crouch: 5, fx: 2, fy: -22, sa: -1.2, bx: 2, by: -26, sb: -1.5 }],
    [-0.03, { ...BASE, x: -6, lean: -3, crouch: 6, fx: 1, fy: -21, sa: -1.2, bx: 1, by: -25, sb: -1.5 }],
    [0, near(20, -31, -0.5, { x: 2, ghost: 1 }), "snap"],
    [0.055, far(21, -23, 0.5, { x: 3 }), "snap"],
    [0.11, near(18, -36, -1, { x: 4 }), "snap"],
    [0.165, far(22, -31, -0.6, { x: 5 }), "snap"],
    [0.22, near(20, -22, 0.2, { x: 5 }), "snap"],
    [0.275, far(21, -27, 0.05, { x: 6 }), "snap"],
    [0.33, { ...BASE, x: 4, lean: -3, crouch: 5, fx: -1, fy: -33, sa: -2.5, bx: 2, by: -23, sb: -1.2 }, "snap"],
    [0.37, { ...BASE, x: 7, lean: 2, crouch: 4, fx: 16, fy: -34, sa: -1, bx: -7, by: -24, sb: -2.4, ghost: 1 }, "snap"],
    [0.43, { ...BASE, x: 9, lean: 6, crouch: 6, fx: 22, fy: -23, sa: 0.15, bx: -9, by: -24, sb: -2.6, ffx: 13, fbx: -10, toeB: true }, "snap"],
    [0.68, { ...BASE, x: 9, lean: 5, crouch: 5, fx: 21, fy: -22, sa: 0.2, bx: -8, by: -24, sb: -2.6 }],
    [1.05, { ...BASE, x: -4 }]
  ],
  hits: [
    { t: 0.05, stop: 0.015, push: 0.5, straw: 3, flash: 0.02 },
    { t: 0.105, stop: 0.015, push: -0.3, straw: 3, flash: 0.02 },
    { t: 0.16, stop: 0.015, push: 0.5, straw: 3, flash: 0.02 },
    { t: 0.215, stop: 0.015, push: -0.3, straw: 3, flash: 0.02 },
    { t: 0.27, stop: 0.015, push: 0.5, straw: 3, flash: 0.02 },
    { t: 0.325, stop: 0.015, push: -0.3, straw: 3, flash: 0.02 },
    { t: 0.42, stop: 0.12, shake: 0.18, amp: 2, push: 2.6, straw: 16 }
  ],
  dust: [{ t: 0.43, x: 20, n: 7, dir: 1 }, { t: 0, x: -6, n: 3, dir: -1 }]
};
var EVERY = 0.055;
var CUTS = [
  [21, -27, -0.5, 1],
  [33, -16, 0.9, -1],
  [26, -38, 2.4, 1],
  [37, -30, -1.8, -1],
  [19, -17, 0.2, 1],
  [30, -24, 1.4, -1]
];
function create25(o) {
  const C = fit(o.palette, 7), Rg = new Rng(o.seed), ps = new Particles({ rng: Rg, ground: () => 0, sparks: o.sparks }), lights = new Lights();
  const small = CUTS.map(([x, y, rot, dir], i) => swing({ cx: x, cy: y, R: Rg.range(12, 15), sy: Rg.range(0.55, 0.75), rot, a0: Rg.range(-2.8, -2.2), dir, span: Rg.range(2.3, 2.8), W: Rg.range(5.2, 6.4), t0: i * EVERY, sweep: 0.035, hold: 0.03, trail: 0.13, ramp: C }));
  const big = swing({ cx: 24, cy: -26, R: 30, sy: 0.36, k: 0.24, rot: 0.12, a0: 3, dir: -1, span: 2.85, W: 11, t0: small.length * EVERY + 0.04, sweep: 0.055, hold: 0.06, trail: 0.24, ramp: C });
  const all = [...small, big], ends = all.map(slashEnd), done = all.map(() => false);
  const slivers = [-2.6, -1.5, -0.4, 0.7].map((a) => ({ a: a + Rg.range(-0.2, 0.2), r: Rg.range(4, 7), v: Rg.range(70, 110), arc: Rg.range(0.4, 0.7) }));
  let t = 0;
  return {
    update(dt) {
      t += dt;
      all.forEach((s, i) => {
        if (done[i] || t < s.t0 + s.sweep) return;
        done[i] = true;
        const e = ends[i], last = s === big;
        lights.add(e.x, e.y, last ? 56 : 26, C[3], last ? 0.6 : 0.4, last ? 0.4 : 0.14);
        if (last) lights.add(e.x, e.y, 16, WHITE, 0.7, 0.08);
        for (let k = 0; k < (last ? 12 : 3); k++) {
          const a = Math.atan2(e.dy, e.dx) + Rg.range(-0.5, 0.5), sp = Rg.range(100, last ? 340 : 220);
          ps.spawn(P.SPARK, e.x, e.y, Math.cos(a) * sp, Math.sin(a) * sp, Rg.range(0.1, last ? 0.35 : 0.22));
        }
        shavings(ps, Rg, s, last ? 14 : 4, [C[4], C[5]]);
        if (last) for (let k = 0; k < 5; k++) ps.spawn(P.STAR, s.cx + Rg.range(-22, 22), s.cy + Rg.range(-14, 14), 0, -4, Rg.range(0.2, 0.45), Rg.chance(0.5) ? C[5] : WHITE, Rg.range(1, 2.2), Rg.range(0.05, 0.25));
      });
      ps.update(dt);
      lights.update(dt);
    },
    draw(p) {
      for (const s of all) slash(p, s, t);
      all.forEach((s, i) => {
        const e = ends[i], g = t - s.t0 - s.sweep * 0.6, last = s === big, life = last ? 0.24 : 0.12;
        if (g > 0 && g < life) sparkle(p, e.x, e.y, (last ? 10 : 4) * ease.outBack(Math.min(1, g / 0.04)) * (1 - g / life), C[5], C[3], last ? 0.6 : 0.35);
        const u = t - s.t0;
        if (u > 0 && u < s.sweep + 0.1) {
          const h = slashEnd({ ...s, span: s.span * ease.outExpo(clamp(u / s.sweep)) });
          p.glow(h.x, h.y, last ? 40 : 22, C[3], (last ? 0.5 : 0.35) * (1 - u / (s.sweep + 0.1)));
        }
      });
      const q = t - big.t0 - big.sweep;
      if (q > 0.02 && q < 0.14) {
        const k = (q - 0.02) / 0.12, e = ends[ends.length - 1];
        for (const s of slivers) sliver(p, e.x, e.y, s.a + Math.atan2(e.dy, e.dx), s.r + s.v * (q - 0.02), s.arc * (1 - 0.4 * k), k < 0.4 ? C[6] : k < 0.7 ? C[5] : C[4], 1 - k);
      }
      ps.draw(p);
      lights.draw(p);
    }
  };
}

// vendor/pixelfx/src/fx/melee/double-slash.js
var double_slash_exports = {};
__export(double_slash_exports, {
  act: () => act12,
  create: () => create26,
  meta: () => meta39
});
var meta39 = {
  name: "Double slash",
  desc: "A down cut, then an up cut that crosses it: the moment the X closes both strokes flash white, the crossing bursts with light and sparks, and a dotted X lingers.",
  tags: ["melee", "slash", "combo", "sword", "cross", "combat", "directional", "one-shot"],
  size: [164, 108],
  origin: [44, 92],
  duration: 0.8,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  options: {
    palette: ["#2a0a22", "#5e1238", "#a01f4e", "#e0386a", "#ff86a6", "#ffd2dd", "#ffffff"],
    sparks: ["#fff3a6", "#ffe26b", "#ff8a2a", "#f2561d"],
    seed: 6
  }
};
var STANCE = { ...READY, weapon: "sword", fx: 12, fy: -21, sa: -0.85 };
var HIGH2 = { ...STANCE, x: -7, crouch: 4, lean: -4, fx: -7, fy: -35, sa: -2.65, bx: 9, by: -25, armsFront: true, ffx: 9, fbx: -8 };
var LOW = { ...STANCE, x: 3, crouch: 6, lean: 6, fx: 22, fy: -20, sa: 0.62, bx: -8, by: -24, ffx: 13, fbx: -10, toeB: true };
var act12 = {
  target: { x: 62 },
  poses: [
    [-0.42, { ...STANCE, x: -7 }],
    [-0.18, HIGH2],
    [-0.04, { ...HIGH2, crouch: 5 }],
    [0, { ...STANCE, x: 0, crouch: 2, lean: 3, fx: 16, fy: -37, sa: -1.45, bx: -7, by: -24, ffx: 11, fbx: -9, ghost: 1 }, "snap"],
    [0.06, LOW, "snap"],
    [0.14, { ...LOW, x: 4, crouch: 6, lean: 5, fx: 20, fy: -17, sa: 0.85, ghost: 1 }],
    [0.17, { ...LOW, x: 5, crouch: 3, lean: 5, fx: 22, fy: -28, sa: 0.1, by: -18, toeB: true, ghost: 1 }, "snap"],
    [0.21, { ...LOW, x: 6, crouch: 1, lean: 6, fx: 19, fy: -37, sa: -0.95, by: -18, ffx: 13, fby: -6 }, "snap"],
    [0.5, { ...LOW, x: 6, crouch: 3, lean: 3, fx: 18, fy: -36, sa: -1.05, by: -19, ffx: 12 }],
    [0.92, { ...STANCE, x: -7 }]
  ],
  hits: [
    { t: 0.06, stop: 0.05, shake: 0.08, amp: 1, push: 1.4, straw: 8 },
    { t: 0.16, stop: 0.14, shake: 0.2, amp: 2, push: 2.8, straw: 18, y: -28 }
  ],
  dust: [{ t: 0.06, x: 16, n: 5, dir: 1 }, { t: 0.17, x: -8, n: 4, dir: -1 }]
};
var UP2 = 0.14;
var R02 = 62;
var cut = (x, y, th, dir, span, extra) => through(x, y, th, dir, R02, span, 0.55, extra);
function create26(o) {
  const C = fit(o.palette, 7), Rg = new Rng(o.seed), ps = new Particles({ rng: Rg, ground: () => 0, sparks: o.sparks }), lights = new Lights();
  const X = 34, Y2 = -23;
  const down = cut(X, Y2, 0.72, 1, 0.84, { W: 10, t0: 0, sweep: 0.06, hold: 0.07, trail: 0.24, ramp: C, lens: true });
  const up = cut(X, Y2, -0.66, -1, 0.84, { W: 11, t0: UP2, sweep: 0.06, hold: 0.06, trail: 0.26, ramp: C, lens: true });
  const ends = [slashEnd(down), slashEnd(up)], slivers = [-2.4, -1.1, 0.2, 1.6].map((a) => ({ a: a + Rg.range(-0.2, 0.2), r: Rg.range(5, 8), v: Rg.range(70, 120), arc: Rg.range(0.4, 0.7) }));
  const CLOSE2 = UP2 + 0.012;
  let t = 0, cut1 = false, cut2 = false, closed = false;
  return {
    update(dt) {
      t += dt;
      if (!cut1 && t >= down.sweep) {
        cut1 = true;
        shavings(ps, Rg, down, 10, [C[4], C[5]]);
        for (let i = 0; i < 6; i++) {
          const a = Math.atan2(ends[0].dy, ends[0].dx) + Rg.range(-0.5, 0.5), sp = Rg.range(120, 300);
          ps.spawn(P.SPARK, ends[0].x, ends[0].y, Math.cos(a) * sp, Math.sin(a) * sp, Rg.range(0.12, 0.3));
        }
      }
      if (!closed && t >= CLOSE2) {
        closed = true;
        lights.add(X, Y2, 56, C[3], 0.45, 0.4);
        lights.add(X, Y2, 18, WHITE, 0.6, 0.08);
        for (let i = 0; i < 18; i++) {
          const a = Rg.range(-Math.PI, Math.PI) * 0.8, sp = Rg.range(140, 360);
          ps.spawn(P.SPARK, X, Y2, Math.cos(a) * sp, Math.sin(a) * sp - 40, Rg.range(0.14, 0.4));
        }
        for (let i = 0; i < 5; i++) ps.spawn(P.STAR, X + Rg.range(-14, 14), Y2 + Rg.range(-12, 12), 0, -4, Rg.range(0.2, 0.4), Rg.chance(0.5) ? C[5] : WHITE, Rg.range(1, 2.2), Rg.range(0.05, 0.2));
      }
      if (!cut2 && t >= UP2 + up.sweep) {
        cut2 = true;
        shavings(ps, Rg, up, 12, [C[4], C[5]]);
      }
      ps.update(dt);
      lights.update(dt);
    },
    draw(p) {
      const flash = t >= CLOSE2 && t < CLOSE2 + 0.07 ? 1 : 0;
      down.hot = up.hot = flash;
      slash(p, down, t);
      slash(p, up, t);
      for (const [s, e] of [[down, ends[0]], [up, ends[1]]]) {
        const g = t - s.t0 - s.sweep * 0.6;
        if (g > 0 && g < 0.2) sparkle(p, e.x, e.y, 7 * ease.outBack(Math.min(1, g / 0.05)) * (1 - g / 0.2), C[5], C[3], 0.5);
      }
      const q = t - CLOSE2;
      if (q >= 0 && q < 0.26) {
        const k = q / 0.26;
        flare(p, X, Y2, 22 * Math.pow(1 - k, 1.4), 1 - k, C);
        p.glow(X, Y2, 34, C[4], 0.35 * (1 - k));
      }
      if (q >= 0.03 && q < 0.15) {
        const k = (q - 0.03) / 0.12;
        for (const s of slivers) sliver(p, X, Y2, s.a, s.r + s.v * (q - 0.03), s.arc * (1 - 0.4 * k), k < 0.4 ? C[6] : k < 0.7 ? C[5] : C[4], 1 - k);
      }
      for (const s of [down, up]) {
        const u = t - s.t0;
        if (u <= 0 || u >= 0.25) continue;
        const e = slashEnd({ ...s, span: s.span * ease.outExpo(clamp(u / s.sweep)) });
        p.glow(e.x, e.y, 40, C[3], 0.5 * (1 - u / 0.25));
      }
      ps.draw(p);
      lights.draw(p);
    }
  };
}

// vendor/pixelfx/src/fx/melee/spin-slash.js
var spin_slash_exports = {};
__export(spin_slash_exports, {
  act: () => act13,
  create: () => create27,
  meta: () => meta40
});
var meta40 = {
  name: "Spin slash",
  desc: "The blade whirls once round the waist on a tilted plane, behind the body and back in front; the closed ring flares white, dissolves into a dotted trace and throws sparks.",
  tags: ["melee", "slash", "spin", "sword", "aoe", "combat", "one-shot"],
  size: [208, 104],
  origin: [104, 84],
  duration: 0.8,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  options: {
    palette: ["#16224a", "#1f4a86", "#2a7fc0", "#48b8ec", "#9fe2ff", "#e2f7ff", "#ffffff"],
    sparks: ["#fff3a6", "#ffe26b", "#ff8a2a", "#f2561d"],
    radius: 46,
    seed: 3
  }
};
var STANCE2 = { ...READY, weapon: "sword", fx: 12, fy: -21, sa: -0.85 };
var WOUND = { ...STANCE2, crouch: 6, lean: -2, yaw: 1.1, fx: 13, fy: -20, sa: 0.3, bx: 6, by: -24, ffx: 8, fbx: -8 };
var WIDE = { ...STANCE2, crouch: 5, lean: 3, fx: 21, fy: -21, sa: 0.05, bx: -9, by: -23, ffx: 11, fbx: -11 };
var act13 = {
  target: { x: 60 },
  poses: [
    [-0.46, STANCE2],
    [-0.2, WOUND],
    [-0.02, { ...WOUND, crouch: 7, yaw: 1.3 }],
    [0, { ...WIDE, sa: -0.1, ghost: 1 }, "snap"],
    [0.05, { ...WIDE, yaw: -1.57, ghost: 1 }, "snap"],
    [0.09, { ...WIDE, yaw: -3.14, ghost: 1 }, "snap"],
    [0.13, { ...WIDE, yaw: -4.71, ghost: 1 }, "snap"],
    [0.17, WIDE, "snap"],
    [0.56, { ...WIDE, crouch: 4, lean: 2 }],
    [0.92, STANCE2]
  ],
  hits: [{ t: 0.17, stop: 0.12, shake: 0.16, amp: 2, push: 2.4, straw: 16 }],
  dust: [{ t: 0, x: 0, n: 6 }, { t: 0.17, x: 12, n: 6, dir: 1 }]
};
var SW = 0.17;
var FLARE = 0.3;
var turn = (t) => 1 - Math.pow(1 - clamp(t / SW), 1.6);
var passedAt = (f) => SW * (1 - Math.pow(1 - clamp(f), 1 / 1.6));
function create27(o) {
  const C = fit(o.palette, 7), n = C.length, Rg = new Rng(o.seed), R04 = o.radius;
  const ps = new Particles({ rng: Rg, ground: () => 0, sparks: o.sparks }), lights = new Lights();
  const A2 = swing({ cx: 0, cy: -17, R: R04, sy: 0.27, rot: -0.1, a0: 0.5, dir: -1, k: 0.15 });
  const E = { ...A2, R: R04 * 0.8, k: 0.1 };
  const W3 = 16, WE = 5;
  const DIM = [C[0], C[0], C[1], C[2], C[3], C[4], C[5]];
  let t = 0, closed = false, lastU = 0;
  const body3 = (p, s, w0, lag, half, rim) => {
    const U = TAU * turn(t - lag), ramp3 = half < 0 ? DIM : C;
    if (U < 0.02 || t - lag > SW + 0.02) return;
    smear(p, s, 0, U, w0, (u, r, out) => {
      const age = t - lag - passedAt(u / TAU), lead = U - u;
      const w = w0 * Math.pow(clamp(lead / 0.85), 0.5) * (0.3 + 0.7 * Math.exp(-age / 0.075)) * Math.pow(clamp(u / 1.3), 0.7);
      if (w < 0.45) return;
      const q = (s.R - r) / w;
      if (q < 0 || q > 1) return;
      const ci = rim && q < 0.26 && age < 0.06 ? 0 : Math.round(q * (n - 1) * 0.7 + age * 13 + (rim ? 0.4 : 1.4));
      out.c = ramp3[n - 1 - clamp(ci, 0, n - 1)];
      out.a = Math.min(1, u / 1.1 + 0.2);
    }, half);
  };
  const ring3 = (p, half) => {
    body3(p, E, WE, 0.025, half, false);
    body3(p, A2, W3, 0, half, true);
    if (t < SW + 0.04) glowAlong(p, A2, A2.R - 5, 0, TAU * turn(t), 14, C[3], (u) => (half < 0 ? 0.2 : 0.3) * Math.exp(-(t - passedAt(u / TAU)) / 0.08), half);
    if (t < SW) return;
    const f = (t - SW) / FLARE, ramp3 = half < 0 ? DIM : C;
    if (f < 1) {
      const R = A2.R + 6 * ease.outCubic(f), th = f < 0.13 ? 9 : Math.max(1, 6 * Math.pow(1 - f, 1.5) + 0.5), S = { ...A2, R };
      const step = f < 0.13 ? 6 : f < 0.3 ? 5 : f < 0.55 ? 4 : 3;
      smear(p, S, 0, TAU, th, (u, r, out) => {
        const q = (R - r) / th;
        if (q < 0 || q > 1) return;
        out.c = f < 0.13 ? q < 0.6 ? WHITE : ramp3[5] : q < 0.45 ? ramp3[step] : ramp3[step - 1];
        out.a = f < 0.4 ? 1 : 1.3 - f;
      }, half);
      glowAlong(p, S, R - 2, 0, TAU, 14, C[4], 0.32 * (1 - f) * (1 - f), half);
    }
    const k = 1 - clamp((t - SW - 0.06) / 0.4);
    if (k > 0) trace2(p, A2, A2.R - 0.5, 0, TAU, ramp3[4], (u) => clamp(k * 1.5 - rand(Math.floor(u * 30), 5) * 0.8) * 0.95, half);
  };
  return {
    update(dt) {
      t += dt;
      const U = TAU * turn(t);
      if (t < SW) {
        for (let u = lastU; u < U; u += 0.3) {
          const tr = travel2(A2, u), ox = tr.x - A2.cx, oy = tr.y - A2.cy, l = Math.hypot(ox, oy) || 1, sp = Rg.range(40, 120);
          ps.spawn(P.MOTE, tr.x, tr.y, tr.dx * sp + ox / l * sp * 0.35, tr.dy * sp * 0.6 - Rg.range(5, 30), Rg.range(0.22, 0.45), C[4 + Rg.int(0, 1)], 0.55, 0, Math.sin(tr.a) < 0 ? PF.BACK : 0);
        }
        lastU = U;
      }
      if (!closed && t >= SW) {
        closed = true;
        lights.add(A2.cx, A2.cy + 4, 90, C[3], 0.4, 0.4);
        const end = travel2(A2, TAU);
        for (let i = 0; i < 9; i++) {
          const a = Math.atan2(end.dy, end.dx) + Rg.range(-0.45, 0.35), sp = Rg.range(160, 360);
          ps.spawn(P.SPARK, end.x, end.y, Math.cos(a) * sp, Math.sin(a) * sp - Rg.range(20, 70), Rg.range(0.14, 0.36));
        }
        for (let i = 0; i < 16; i++) {
          const u = Rg.range(0, TAU), tr = travel2(A2, u), sp = Rg.range(110, 260);
          ps.spawn(P.SPARK, tr.x, tr.y, tr.dx * sp, tr.dy * sp - Rg.range(20, 80), Rg.range(0.12, 0.32), 0, 1, 0, Math.sin(tr.a) < 0 ? PF.BACK : 0);
        }
        for (let i = 0; i < 6; i++) {
          const u = Rg.range(0, TAU), [x, y] = onSwing(A2, A2.R + Rg.range(-1, 3), u);
          ps.spawn(P.STAR, x, y, 0, -Rg.range(2, 8), Rg.range(0.25, 0.5), Rg.chance(0.5) ? C[5] : WHITE, Rg.range(1.2, 2.6), Rg.range(0.04, 0.16), Math.sin(A2.a0 + A2.dir * u) < 0 ? PF.BACK : 0);
        }
      }
      ps.update(dt);
      lights.update(dt);
    },
    drawBack(p) {
      ring3(p, -1);
      ps.draw(p, "back");
    },
    draw(p) {
      ring3(p, 1);
      if (t < 0.06) {
        const [x, y] = onSwing(A2, A2.R - 3, 0);
        sparkle(p, x, y, 7 * (1 - t / 0.06), C[5], C[3], 0.5);
      }
      const g = t - SW * 0.85, tip = onSwing(A2, A2.R - 3, TAU);
      if (g > 0 && g < 0.24) sparkle(p, tip[0], tip[1], 10 * ease.outBack(Math.min(1, g / 0.05)) * (1 - g / 0.24), C[5], C[3], 0.6);
      if (t < SW + 0.05) {
        const U = TAU * turn(t), [x, y] = onSwing(A2, A2.R - 5, U), far2 = Math.sin(A2.a0 + A2.dir * U) < 0;
        p.glow(x, y, far2 ? 26 : 38, C[3], (far2 ? 0.3 : 0.5) * (1 - smooth(SW - 0.04, SW + 0.05, t)));
      }
      ps.draw(p, "front");
      lights.draw(p);
    }
  };
}

// vendor/pixelfx/src/fx/melee/scythe-reap.js
var scythe_reap_exports = {};
__export(scythe_reap_exports, {
  act: () => act14,
  create: () => create28,
  meta: () => meta41
});
var meta41 = {
  name: "Scythe reap",
  desc: "A slow, huge dark crescent reaps round the front with a pale ghostly edge; it hangs, then tears away from the tail into curling wisps and cold vapour.",
  tags: ["melee", "scythe", "reap", "dark", "ghost", "death", "slash", "combat", "one-shot"],
  size: [184, 116],
  origin: [84, 98],
  duration: 2.1,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  options: {
    palette: ["#07040c", "#140a22", "#24113a", "#3b1d58", "#5a3a82", "#7fd6c0", "#d8fff2", "#ffffff"],
    seed: 13
  }
};
var REST_ = { ...READY, weapon: "scythe", x: 2, sa: -1.5, fx: 11, fy: -22, bx: 7, by: -16 };
var OUT_ = { ...REST_, two: true, crouch: 4, lean: 4, fx: 17, fy: -27, sa: -0.45, ffx: 11, fbx: -8 };
var END = { ...REST_, two: true, x: 0, yaw: 3.14, crouch: 6, lean: 4, fx: 15, fy: -24, sa: 0.3, ffx: 11, fbx: -10, toeB: true };
var act14 = {
  target: { x: 66 },
  poses: [
    [-0.56, REST_],
    [-0.26, OUT_],
    [0.08, { ...OUT_, crouch: 5 }],
    [0.2, { ...OUT_, yaw: 0.8, crouch: 5, lean: 3, fx: 16, fy: -23, sa: 0.1, ghost: 1 }],
    [0.3, { ...OUT_, x: 1, yaw: 1.9, crouch: 6, lean: 3, fx: 15, fy: -23, sa: 0.2, ghost: 1 }],
    [0.42, END],
    [0.92, { ...END, crouch: 5 }],
    [1.3, { ...REST_, x: 1, yaw: 1.4, crouch: 4 }],
    [1.7, REST_]
  ],
  hits: [{ t: 0.14, stop: 0.12, shake: 0.16, amp: 2, push: 2.4, straw: 20, skin: "shadow" }],
  dust: [{ t: 0.3, x: 2, n: 6 }]
};
var WIND2 = 0.08;
var SWEEP = 0.34;
var HANG = 0.14;
var TEAR = 0.55;
var T0 = WIND2;
var T1 = WIND2 + SWEEP;
var T2 = T1 + HANG;
var T3 = T2 + TEAR;
var head2 = (t) => ease.inOutSine(clamp((t - T0) / SWEEP));
function create28(o) {
  const C = fit(o.palette, 8), Rg = new Rng(o.seed), ps = new Particles({ rng: Rg, ground: () => 0, haze: C[5] }), lights = new Lights();
  const A2 = swing({ cx: 8, cy: -33, R: 52, sy: 0.6, k: 0.1, rot: 0.08, a0: -0.5, dir: 1, span: 3.5 });
  const W3 = 21;
  const wisps = [];
  let t = 0, lastTear = 0;
  const tear = () => smooth(T2, T3, t);
  const addWisp = (x, y, far2) => wisps.push({ x, y, vx: Rg.range(-12, 12), vy: -Rg.range(8, 26), life: Rg.range(0.5, 0.9), max: 0, seed: Rg.range(0, 100), pts: [], far: far2 });
  return {
    update(dt) {
      t += dt;
      if (t < WIND2 && Rg.chance(0.5)) {
        const [x, y] = onSwing(A2, A2.R - 4, 0);
        ps.spawn(P.VAPOUR, x + Rg.range(-14, 14), y + Rg.range(-8, 8), Rg.range(-10, 10), Rg.range(-6, 6), Rg.range(0.3, 0.5), C[5], Rg.range(1.5, 2.5));
      }
      if (t > T0 && t < T1 && Rg.chance(0.5)) {
        const tr = travel2(A2, A2.span * head2(t) * Rg.range(0.75, 1));
        ps.spawn(P.VAPOUR, tr.x, tr.y, tr.dx * 20, -Rg.range(4, 14), Rg.range(0.5, 0.9), C[6], Rg.range(2, 3.5), 0, Math.sin(tr.a) < 0 ? PF.BACK : 0);
      }
      const k = tear();
      for (let u = lastTear; u < k * 1.15; u += 0.022) {
        const uu = Math.min(1, u) * A2.span, tr = travel2({ ...A2, R: A2.R - Rg.range(0, 8) }, uu), far2 = Math.sin(tr.a) < 0;
        addWisp(tr.x, tr.y, far2);
        if (Rg.chance(0.5)) ps.spawn(P.VAPOUR, tr.x, tr.y, Rg.range(-10, 10), -Rg.range(6, 18), Rg.range(0.55, 0.85), Rg.chance(0.5) ? C[5] : C[4], Rg.range(2.5, 4.5), 0, far2 ? PF.BACK : 0);
        if (Rg.chance(0.2)) ps.spawn(P.STAR, tr.x + Rg.range(-3, 3), tr.y + Rg.range(-3, 3), 0, -6, Rg.range(0.25, 0.5), Rg.chance(0.5) ? C[6] : WHITE, Rg.range(0.6, 1.6), 0, far2 ? PF.BACK : 0);
      }
      lastTear = Math.max(lastTear, k * 1.15);
      for (let i = wisps.length - 1; i >= 0; i--) {
        const w = wisps[i];
        w.max += dt;
        if (w.max > w.life) {
          wisps.splice(i, 1);
          continue;
        }
        w.vy -= 30 * dt;
        w.vx += Math.sin(w.max * 9 + w.seed) * 120 * dt;
        w.vx -= w.vx * 2 * dt;
        w.vy -= w.vy * 1.2 * dt;
        w.x += w.vx * dt;
        w.y += w.vy * dt;
        w.pts.push([w.x, w.y]);
        if (w.pts.length > 14) w.pts.shift();
      }
      ps.update(dt);
      lights.update(dt);
    },
    drawBack(p) {
      this.blade(p, -1);
      ps.draw(p, "back");
      this.threads(p, true);
    },
    draw(p) {
      this.blade(p, 1);
      if (t < WIND2 + 0.05) {
        const [x, y] = onSwing(A2, A2.R - 3, 0);
        sparkle(p, x, y, 6 * Math.min(1, t / 0.04) * (1 - smooth(WIND2 - 0.02, WIND2 + 0.05, t)), C[6], C[5], 0.45);
      }
      const g = t - T1 + 0.06;
      if (g > 0 && g < 0.3) {
        const [x, y] = onSwing(A2, A2.R - 3, A2.span);
        sparkle(p, x, y, 9 * ease.outBack(Math.min(1, g / 0.06)) * (1 - g / 0.3), C[6], C[5], 0.55);
      }
      ps.draw(p, "front");
      this.threads(p, false);
      lights.draw(p);
    },
    blade(p, half) {
      const U = A2.span * head2(t), k = tear();
      if (U < 0.02 || k >= 1) return;
      const ramp3 = half < 0 ? [C[0], C[0], C[1], C[2], C[3], C[4], C[5], C[6]] : C;
      smear(p, A2, 0, U, W3, (u, r, out, a) => {
        const v = u / U, w = W3 * Math.pow(Math.sin(Math.PI * Math.pow(v, 1.7)), 0.55);
        if (w < 0.5) return;
        const q = (A2.R - r) / w;
        if (q < 0 || q > 1) return;
        const n = rand(Math.floor(u * 40), Math.floor(r), 7);
        if (k > 0 && u / A2.span < k * 1.2 - n * 0.2) return;
        const ci = q < 0.08 ? 7 : q < 0.16 ? 6 : q < 0.25 ? 5 : q < 0.4 ? 4 : q < 0.62 ? 3 : 2;
        out.c = ramp3[t > T1 && q < 0.2 ? ci - 1 : ci];
        out.a = Math.min(1, v / 0.25);
      }, half);
      glowAlong(p, A2, A2.R - 2, Math.max(0, k * 1.2 * A2.span - 0.3), U, 14, C[5], (u) => 0.3 * (u / U), half, 0.25);
    },
    threads(p, back) {
      for (const w of wisps) {
        if (w.far !== back) continue;
        const life = 1 - w.max / w.life;
        for (let i = 1; i < w.pts.length; i++) {
          const f = i / w.pts.length;
          p.line(w.pts[i - 1][0], w.pts[i - 1][1], w.pts[i][0], w.pts[i][1], f > 0.75 ? C[6] : f > 0.4 ? C[5] : C[3], life * (0.3 + 0.7 * f));
        }
        if (life > 0.5) p.glow(w.x, w.y, 5, C[5], 0.25 * life);
      }
    }
  };
}

// vendor/pixelfx/src/fx/shadow/grasping-hands.js
var grasping_hands_exports = {};
__export(grasping_hands_exports, {
  create: () => create29,
  meta: () => meta42
});
var meta42 = {
  name: "Grasping hands",
  desc: "Shadow arms burst up out of a dark pool with a splash, clench their hands into claws, strain, and are dragged back under, fingers clawing at the air.",
  tags: ["shadow", "hands", "arms", "grab", "ground", "dark", "magic", "one-shot"],
  size: [200, 116],
  origin: [100, 100],
  duration: 3.1,
  loop: false,
  fps: 30,
  bg: "ground",
  options: { palette: VOID, seed: 5 }
};
var RX2 = 42;
var OPEN3 = 0.32;
var SHUT = 2.35;
var LX3 = -0.6;
var LY3 = -0.8;
function arm(A2, t) {
  const e = clamp((t - A2.t0) / 0.22), d = clamp((t - A2.td) / 0.34);
  if (e <= 0 || d >= 1) return null;
  const rise = ease.outBack(e, 1.6) * (1 - ease.inQuad(d)), hidden = (1 - rise) * A2.L;
  const grip = gripOf(A2, t), strain = t > A2.t0 + 0.5 && t < A2.td ? Math.sin(t * 47 + A2.ph) * 0.03 : 0;
  const elbow = A2.bend * (0.3 + 0.7 * grip) * (1 - d) + strain, lean = A2.lean + 0.06 * Math.sin(t * 2.2 + A2.ph) + d * A2.lean * 0.6;
  let th = -Math.PI / 2 + lean, x = A2.x - Math.cos(th) * hidden, y = A2.y - Math.sin(th) * hidden;
  const pts = [], n = Math.ceil(A2.L / 0.5);
  for (let i = 0; i <= n; i++) {
    const s = i * 0.5, u = s / A2.L;
    pts.push({ x, y, th, w: A2.W * (1 - 0.5 * u) + 0.4, u });
    th += 0.5 * (elbow * Math.exp(-(((u - 0.52) / 0.07) ** 2)) / (0.07 * Math.sqrt(Math.PI) * A2.L) + A2.curve / A2.L);
    x += Math.cos(th) * 0.5;
    y += Math.sin(th) * 0.5;
  }
  return pts;
}
function gripOf(A2, t) {
  const shut = ease.outBack(clamp((t - A2.t0 - 0.3) / 0.12), 2.2), splay = smooth(A2.td, A2.td + 0.12, t);
  return shut * (1 - splay) - 0.35 * splay;
}
function drawArm(p, A2, pts, C) {
  const surf = A2.y;
  for (const q of pts) {
    if (q.y > surf) continue;
    const nx = -Math.sin(q.th), ny = Math.cos(q.th), ks = nx * LX3 + ny * LY3 >= 0 ? 1 : -1;
    for (let v = -q.w; v <= q.w; v += 0.5) {
      const x = q.x + nx * v, y = q.y + ny * v, u = v / q.w * ks;
      if (y <= surf) p.px(x, y, u > 0.55 ? C[2] : u > -0.45 ? C[1] : C[0]);
    }
  }
  for (const q of pts) {
    if (q.y > surf) continue;
    const nx = -Math.sin(q.th), ny = Math.cos(q.th), f = nx * LX3 + ny * LY3, ks = f >= 0 ? 1 : -1, l = ks * q.w;
    if (q.y - ny * l <= surf) p.px(q.x - nx * l, q.y - ny * l, C[3]);
    if (q.y + ny * l <= surf) p.px(q.x + nx * l, q.y + ny * l, Math.abs(f) > 0.8 ? C[7] : C[6]);
  }
  const base = pts.find((q) => q.y <= surf);
  if (base) p.line(base.x - base.w - 1.5, surf, base.x + base.w + 1.5, surf, C[5]);
}
function drawHand(p, A2, pts, C, t) {
  const tip = pts[pts.length - 1];
  if (tip.y > A2.y - 2) return;
  const th = tip.th, dx = Math.cos(th), dy = Math.sin(th), nx = -dy, ny = dx, g = gripOf(A2, t), side = A2.curl;
  const cx = tip.x + dx * 2.6, cy = tip.y + dy * 2.6;
  p.shade(cx - 5, cy - 5, cx + 5, cy + 5, (x, y) => {
    const a = (x - cx) * dx + (y - cy) * dy, b = (x - cx) * nx + (y - cy) * ny, d = (a / 3) ** 2 + (b / 2.7) ** 2;
    if (d > 1.25) return;
    if (d > 1) return b * side < 0 ? C[6] : C[3];
    return b * side < -1 ? C[2] : C[1];
  });
  const bone = (x0, y0, ang, len2, last) => {
    const x1 = x0 + Math.cos(ang) * len2, y1 = y0 + Math.sin(ang) * len2, ox = Math.round(-Math.sin(ang) * side * -1), oy = Math.round(Math.cos(ang) * side * -1);
    p.line(x0, y0, x1, y1, C[1]);
    p.line(x0 + ox, y0 + oy, x1 + ox, y1 + oy, C[5]);
    if (last) p.px(x1, y1, WHITE), p.px(x1 + Math.cos(ang), y1 + Math.sin(ang), C[7]);
    return [x1, y1];
  };
  const spread = 1 - 0.65 * Math.max(0, g), curl = g * 1.2;
  [-2.2, -0.75, 0.75, 2.2].forEach((o, i) => {
    const bx = cx + dx * 2.6 + nx * o * 0.9, by = cy + dy * 2.6 + ny * o * 0.9, len2 = i === 0 || i === 3 ? 2.6 : 3.2;
    const a0 = th + o * 0.2 * spread, [jx2, jy2] = bone(bx, by, a0 + curl * side * 0.6, len2, false);
    bone(jx2, jy2, a0 + curl * side * 1.5, len2 * 0.85, true);
  });
  const [jx, jy] = bone(cx - nx * side * 2.4, cy - ny * side * 2.4, th - side * (1 - 0.6 * g), 2.4, false);
  bone(jx, jy, th - side * (0.6 - 1.4 * g), 2, true);
  p.glow(cx, cy, 8, C[5], 0.18 + 0.3 * Math.max(0, g));
}
function create29(o) {
  const C = fit(o.palette, 8), DIM = [C[0], C[0], C[1], C[1], C[3], C[4], C[5], C[6]], R = new Rng(o.seed), floor = () => 0;
  const ps = new Particles({ rng: R, ground: floor, sparks: [C[7], C[6], C[5], C[4]], haze: C[4] });
  const puffs = new Puffs({ rng: R, flame: [C[7], C[6], C[5], C[4], C[3], C[2], C[1], C[1], C[0]], soot: [mix(C[3], C[2], 0.55), mix(C[2], C[1], 0.5)], cap: mix(C[4], C[2], 0.5), rim: [C[6], C[5], C[4]], floor });
  const ripples = [], splats = [], lights = [];
  let t = 0, acc = 0;
  const rx = (tt) => RX2 * ease.outCubic(clamp(tt / OPEN3)) * (1 - ease.inCubic(clamp((tt - SHUT) / 0.45)));
  const drops = new Drops2({ onLand: (x, y, v, s) => Math.abs(x) < rx(t) * 0.95 ? ripples.push({ x, t0: t, life: 0.5, w: 0.6 }) : splats.push({ x, t0: t, s }) });
  const LAY = [[-20, -2.5, 1], [17, -2.5, -1], [-30, 2.5, 1], [28, 2.5, -1]];
  const arms = LAY.map(([x, y, toward], i) => ({
    x: x + R.range(-3, 3),
    y,
    back: y < 0,
    L: y < 0 ? R.range(44, 52) : R.range(36, 44),
    W: y < 0 ? R.range(3.2, 3.8) : R.range(3.6, 4.2),
    lean: -toward * R.range(0.16, 0.3),
    bend: toward * R.range(0.35, 0.6),
    curve: toward * R.range(0.05, 0.15),
    curl: toward,
    t0: 0.3 + [1, 3, 0, 2][i] * 0.06 + R.range(0, 0.03),
    td: 1.45 + [2, 0, 3, 1][i] * 0.09 + R.range(0, 0.05),
    ph: R.range(0, TAU),
    up: false,
    shut: false,
    down: false
  }));
  function splash(x, y, n, k) {
    for (let i = 0; i < n; i++) drops.add(x + R.range(-2, 2), y - 1, R.range(-70, 70) * k, -R.range(90, 220) * k, R.chance(0.4) ? 2 : 1);
    ripples.push({ x, t0: t, life: 0.7, w: 1 });
    lights.push({ x, y: y - 7, r: 30, k: 0.55 * k, life: 0.25, max: 0.25 });
  }
  return {
    update(dt) {
      t += dt;
      for (const A2 of arms) {
        if (!A2.up && t >= A2.t0) A2.up = true, splash(A2.x, A2.y, 12, 1);
        if (!A2.shut && t >= A2.t0 + 0.36) {
          A2.shut = true;
          const pts = arm(A2, t);
          if (pts) {
            const q = pts[pts.length - 1];
            lights.push({ x: q.x, y: q.y, r: 22, k: 0.7, life: 0.2, max: 0.2 });
            A2.snap = { x: q.x + Math.cos(q.th) * 4, y: q.y + Math.sin(q.th) * 4, t0: t };
            for (let i = 0; i < 6; i++) {
              const a = R.range(0, TAU), sp = R.range(60, 130);
              ps.spawn(P.SPARK, A2.snap.x, A2.snap.y, Math.cos(a) * sp, Math.sin(a) * sp - 20, R.range(0.12, 0.3));
            }
            puffs.spawn(PK.SOOT, A2.snap.x, A2.snap.y, 0, -12, 0.6, 3.5);
          }
        }
        if (!A2.down && t >= A2.td + 0.28) A2.down = true, splash(A2.x, A2.y, 8, 0.7);
      }
      const r = rx(t);
      if (r > 8 && t < SHUT - 0.4) {
        for (acc += dt * 8; acc > 1; acc--) puffs.spawn(PK.SOOT, R.range(-0.8, 0.8) * r, -R.range(1, 4), R.range(-8, 8), -R.range(14, 28), R.range(0.6, 0.85), R.range(3, 6));
        if (R.chance(dt * 12)) ps.spawn(P.MOTE, R.range(-0.8, 0.8) * r, -2, R.range(-8, 8), -R.range(30, 70), R.range(0.5, 0.9), R.pick([C[7], C[6], C[5]]), R.range(0.6, 1));
        if (R.chance(dt * 6)) ps.spawn(P.VAPOUR, R.range(-0.7, 0.7) * r, -R.range(2, 8), R.range(-6, 6), -R.range(10, 22), R.range(0.6, 0.9), R.chance(0.5) ? C[3] : C[4], R.range(3, 6));
        if (R.chance(dt * 3)) ripples.push({ x: R.range(-0.7, 0.7) * r, t0: t, life: 0.6, w: 0.5 });
      }
      for (const a of [ripples, splats]) for (let i = a.length - 1; i >= 0; i--) if (t - a[i].t0 > (a[i].life ?? 0.6)) a.splice(i, 1);
      for (let i = lights.length - 1; i >= 0; i--) if ((lights[i].life -= dt) <= 0) lights.splice(i, 1);
      drops.update(dt);
      puffs.update(dt);
      ps.update(dt);
    },
    drawBack(p) {
      const r = rx(t), k = r / RX2;
      floorPool(p, C, r, t, ripples);
      if (k > 0) {
        p.glow(0, -16, 80, C[4], 0.2 * k);
        p.glow(0, -8, r * 1.7 + 12, C[4], 0.3 * k);
        p.glow(0, 0, r * 1.15, C[5], 0.16 * k);
      }
      puffs.draw(p, PK.SOOT, { x: 0, y: 6, k, reach: 70 });
      ps.draw(p, "back");
      for (const A2 of arms) if (A2.back) {
        const pts = arm(A2, t);
        if (pts) drawArm(p, A2, pts, DIM), drawHand(p, A2, pts, DIM, t);
      }
    },
    draw(p) {
      for (const A2 of arms) if (!A2.back) {
        const pts = arm(A2, t);
        if (pts) drawArm(p, A2, pts, C), drawHand(p, A2, pts, C, t);
      }
      for (const A2 of arms) if (A2.snap && t - A2.snap.t0 < 0.22) {
        const u = (t - A2.snap.t0) / 0.22;
        ringFast(p, A2.snap.x, A2.snap.y, 2 + 5 * ease.outCubic(u), 1, u < 0.4 ? C[6] : u < 0.7 ? C[5] : C[3]);
      }
      drops.draw(p, C[1], C[5]);
      for (const s of splats) {
        const a = 1 - (t - s.t0) / 0.6;
        p.dot(s.x, -0.5, C[1], a * 1.5);
        p.dot(s.x + 1, -0.5, C[2], a);
        p.dot(s.x, -1.5, C[5], a);
      }
      ps.draw(p, "front");
      for (const l of lights) {
        const q = l.life / l.max;
        p.glow(l.x, l.y, l.r * (0.6 + 0.4 * q), C[5], l.k * q * q);
      }
    }
  };
}

// vendor/pixelfx/src/fx/shadow/dark-explosion.js
var dark_explosion_exports = {};
__export(dark_explosion_exports, {
  create: () => create30,
  meta: () => meta43
});
var meta43 = {
  name: "Dark explosion",
  desc: "Motes swirl into a pulsing core, a black star cuts across a violet-white flash, and a black sphere burns at the rim, throws lit shards and smoke, then collapses.",
  tags: ["shadow", "explosion", "void", "dark", "magic", "impact", "one-shot"],
  size: [280, 248],
  origin: [140, 206],
  duration: 3.8,
  loop: false,
  fps: 30,
  bg: "ground",
  options: { palette: VOID, seed: 6 }
};
var Y = -54;
var RS = 16;
var REL = 0.52;
var BURN = 1.62;
var POP2 = 1.84;
var SMOKE = hex("#5d5468");
function sphere(p, C, r, t, heat2) {
  if (r < 0.6) return;
  const E = r + 12 * heat2 + 2;
  p.shade(-E, Y - E, E, Y + E, (x, y, out) => {
    const dx = x, dy = y - Y, d = Math.sqrt(dx * dx + dy * dy);
    if (d > E) return;
    if (d < r - 0.5) {
      const e2 = r - d, ang2 = Math.atan2(dy, dx);
      if (e2 < 1.4 && Math.cos(ang2 - 0.8) > 0.55) return C[2];
      if (r > 8 && (dx + r * 0.45) ** 2 + (dy + r * 0.45) ** 2 < 1.6) return C[3];
      return C[0];
    }
    const e = d - (r - 0.5);
    if (e < 1) {
      out.c = Math.sin(Math.atan2(dy, dx) * 7 + t * 9) > -0.6 ? WHITE : C[7];
      out.k = 0.4;
      return;
    }
    const ang = Math.atan2(dy + e * 0.6, dx), top = Math.max(0, -Math.sin(ang));
    const a1 = ang - t * 0.9, a2 = ang + t * 1.7;
    const i1 = Math.round(a1 * 9 / TAU), i2 = Math.round(a2 * 15 / TAU);
    const T12 = Math.pow(0.5 + 0.5 * Math.cos(a1 * 9), 3) * (0.55 + 0.45 * noise(t * 7 + i1 * 3.7, 1));
    const T22 = Math.pow(0.5 + 0.5 * Math.cos(a2 * 15), 4) * (0.5 + 0.5 * noise(t * 11 + i2 * 5.1, 2));
    const h = heat2 * (0.3 + 0.95 * top) * (1.5 + 12 * Math.max(0, T12) + 6 * Math.max(0, T22));
    if (e > h + 1) return;
    const u = (e - 1) / h;
    out.c = u < 0.18 ? WHITE : u < 0.4 ? C[7] : u < 0.62 ? C[6] : u < 0.84 ? C[5] : C[4];
    out.a = u < 0.8 ? 1 : (1 - u) * 5;
    if (u < 0.6 && (Math.floor(x) + Math.floor(y) & 1) === 0) out.k = 0.25 * (1 - u);
  });
}
function create30(o) {
  const C = fit(o.palette, 8), R = new Rng(o.seed), floor = () => 0;
  const ps = new Particles({ rng: R, ground: floor, sparks: [WHITE, C[7], C[6], C[5]] });
  const embers = new Particles({ rng: R, ground: floor, sparks: [C[7], C[6], C[5], C[4]] });
  const puffs = new Puffs({
    rng: R,
    flame: [WHITE, C[7], C[6], C[5], C[5], C[4], C[4], C[3], C[2]],
    soot: [mix(mix(C[3], C[1], 0.3), SMOKE, 0.45), mix(C[1], SMOKE, 0.3)],
    cap: mix(mix(C[4], C[2], 0.5), SMOKE, 0.4),
    rim: [C[6], C[5], C[4]],
    floor
  });
  const bits = new Bits({ ground: floor }), lights = [], rings = [];
  let t = 0, released = false, collapsing = false, popped = false, acc = 0, dustAcc = 0, flick2 = 1;
  const coreR = (tt) => tt < REL - 0.07 ? 1.5 + 5 * ease.inQuad(tt / REL) : 1;
  const sphereR = (tt) => {
    if (tt < REL) return 0;
    if (tt < BURN) return RS * ease.outBack(clamp((tt - REL) / 0.14), 2.4) * (1 + 0.06 * smooth(REL + 0.3, BURN, tt) + 0.02 * Math.sin(tt * 11));
    if (tt < POP2) return RS * 1.08 * (1 - ease.inQuad((tt - BURN) / (POP2 - BURN)));
    return 0;
  };
  const starL = (tt) => tt < REL || tt > REL + 0.26 ? 0 : 60 * (1 - ease.inQuad(clamp((tt - REL - 0.05) / 0.21)));
  const starRot = (tt) => 0.32 + (tt - REL) * 2.2;
  const burning = (tt) => tt < REL ? clamp(tt / REL) * 0.7 : tt < BURN ? 1 : tt < POP2 ? 1.2 : Math.max(0, 1 - (tt - POP2) / 0.35);
  const light = (x, y, r, c, k, life) => lights.push({ x, y, r, c, k, life, max: life });
  const rim = (a, r) => [Math.cos(a) * r, Y + Math.sin(a) * r];
  function release() {
    light(0, Y, 100, C[4], 1.25, 0.85);
    light(0, Y, 86, mix(C[6], WHITE, 0.5), 1.3, 0.22);
    rings.push({ r0: RS, r1: 104, life: 0.46, max: 0.46, th: 3.6, hot: true, delay: 0 });
    rings.push({ r0: RS * 0.8, r1: 62, life: 0.3, max: 0.3, th: 1.6, hot: true, delay: 0.02 });
    rings.push({ r0: RS, r1: 124, life: 0.62, max: 0.62, th: 1.2, hot: false, delay: 0.07 });
    for (let i = 0; i < 34; i++) {
      const big = i < 20, a = R.range(0, TAU), [x, y] = rim(a, RS * 0.7), sp = big ? R.range(80, 170) : R.range(130, 220);
      bits.add({ kind: B.SHARD, x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - R.range(40, 110), g: 0.75, drag: big ? 1.3 : 1.7, bounce: 0.35, life: R.range(1.6, 2.6), a: R.range(0, TAU), va: R.range(-16, 16), s: big ? R.range(6, 11) : R.range(3, 4.5) });
    }
    for (let i = 0; i < 84; i++) {
      const a = R.range(0, TAU), [x, y] = rim(a, RS * 0.8), sp = R.range(120, 235);
      ps.spawn(P.SPARK, x, y, Math.cos(a) * sp, Math.sin(a) * sp - 50, R.range(0.2, 0.7));
    }
    for (let i = 0; i < 28; i++) {
      const a = R.range(0, TAU), [x, y] = rim(a, RS * 0.9), sp = R.range(30, 130);
      embers.spawn(P.EMBER, x, y, Math.cos(a) * sp, Math.sin(a) * sp - 40, R.range(1.3, 2.5));
    }
    for (let i = 0; i < 24; i++) {
      const a = R.range(0, TAU), [x, y] = rim(a, RS * 0.9), sp = R.range(15, 70);
      puffs.spawn(PK.SOOT, x, y, Math.cos(a) * sp, Math.sin(a) * sp * 0.8 - 14, R.range(2, 2.8), R.range(7, 12), R.range(0.02, 0.3));
    }
    for (let i = 0; i < 12; i++) {
      const s = i % 2 ? 1 : -1;
      puffs.spawn(PK.SOOT, s * R.range(10, 40), -R.range(2, 5), s * R.range(50, 120), -R.range(0, 10), R.range(1.6, 2.4), R.range(5, 9), R.range(0.08, 0.2));
    }
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + R.range(-1.6, 1.6), [x, y] = rim(a, RS), sp = R.range(30, 80);
      puffs.spawn(PK.FLAME, x, y, Math.cos(a) * sp, Math.sin(a) * sp - 30, R.range(0.3, 0.6), R.range(2, 3.6), 0, R.chance(0.5));
    }
    ps.list.length = 0;
    puffs.list = puffs.list.filter((q) => q.delay > 0);
  }
  function pop() {
    light(0, Y, 56, WHITE, 0.9, 0.18);
    light(0, Y, 120, C[5], 0.8, 0.5);
    rings.push({ r0: 2, r1: 40, life: 0.28, max: 0.28, th: 2, hot: true, delay: 0 });
    for (let i = 0; i < 26; i++) {
      const a = R.range(0, TAU), sp = R.range(120, 250);
      ps.spawn(P.SPARK, 0, Y, Math.cos(a) * sp, Math.sin(a) * sp - 40, R.range(0.2, 0.6));
    }
    for (let i = 0; i < 14; i++) {
      const a = R.range(0, TAU), sp = R.range(20, 90);
      embers.spawn(P.EMBER, 0, Y, Math.cos(a) * sp, Math.sin(a) * sp - 30, R.range(0.9, 1.6));
    }
    for (let i = 0; i < 10; i++) {
      const a = R.range(0, TAU), sp = R.range(20, 70);
      puffs.spawn(PK.SOOT, Math.cos(a) * 3, Y + Math.sin(a) * 3, Math.cos(a) * sp, Math.sin(a) * sp - 15, R.range(1.1, 1.7), R.range(3, 6), R.range(0, 0.08));
    }
    for (const q of [...embers.list, ...puffs.list]) {
      const dx = q.x, dy = q.y - Y, d = Math.hypot(dx, dy) || 1, f = 90 * Math.max(0, 1 - d / 70);
      q.vx += dx / d * f;
      q.vy += dy / d * f - f * 0.3;
    }
    for (let i = 0; i < 12; i++)
      puffs.spawn(PK.SOOT, R.range(-6, 6), Y + R.range(-4, 6), R.range(-10, 10), -R.range(20, 55), R.range(1.3, 1.8), R.range(7, 12), R.range(0.02, 0.2));
  }
  return {
    update(dt) {
      t += dt;
      flick2 = 0.88 + 0.12 * Math.sin(t * 37) * Math.sin(t * 23);
      if (t < REL - 0.06) {
        const k = t / REL;
        for (acc += dt * (90 + 150 * k); acc > 1; acc--) {
          const a = R.range(0, TAU), D9 = R.range(36, 84), x = Math.cos(a) * D9, y = Math.min(-3, Y + Math.sin(a) * D9), vt = R.range(50, 110), vi = R.range(10, 40);
          ps.spawn(P.MOTE, x, y, -Math.sin(a) * vt - Math.cos(a) * vi, Math.cos(a) * vt - Math.sin(a) * vi, 0.9, R.pick([WHITE, C[6], C[6], C[5]]), R.range(0.7, 1.2));
        }
        if (R.chance(0.75)) {
          const a = R.range(0, TAU), D9 = R.range(28, 70), T = R.range(0.18, 0.28), v = D9 * 3 / (Math.exp(3 * T) - 1);
          ps.spawn(P.STREAK, Math.cos(a) * D9, Y + Math.sin(a) * D9, -Math.cos(a) * v, -Math.sin(a) * v, T, R.chance(0.5) ? C[7] : C[6]);
        }
        if (t < REL - 0.2 && R.chance(0.16)) {
          const a = R.range(0, TAU), D9 = R.range(34, 60);
          puffs.spawn(PK.SOOT, Math.cos(a) * D9, Y + Math.sin(a) * D9, -Math.sin(a) * 40, Math.cos(a) * 40, R.range(0.6, 0.9), R.range(3, 6));
        }
        attract(ps.list, 0, Y, 22e5 * (0.3 + k), 110, 0.55, 2.5, dt, (q) => q.k === P.MOTE ? 1 : 0, 420);
        attract(puffs.list, 0, Y, 12e5 * (0.3 + k), 90, 0.7, 4, dt, () => 1, 160);
      }
      if (t >= REL && !released) {
        released = true;
        release();
      }
      if (released && t < BURN) {
        const sr = sphereR(t);
        for (acc += dt * 34; acc > 1; acc--) {
          const a = -Math.PI / 2 + R.gauss() * 1.1, [x, y] = rim(a, sr + 1), sp = R.range(10, 35);
          puffs.spawn(PK.FLAME, x, y, Math.cos(a) * sp, Math.sin(a) * sp - R.range(10, 30), R.range(0.25, 0.45), R.range(1.2, 2.2), 0, R.chance(0.2));
        }
        if (R.chance(dt * 10)) {
          const a = -Math.PI / 2 + R.range(-1.4, 1.4), [x, y] = rim(a, sr * 0.9);
          puffs.spawn(PK.SOOT, x, y, Math.cos(a) * 20, -R.range(15, 35), R.range(1.2, 1.7), R.range(5, 9));
        }
        if (R.chance(dt * 8)) {
          const a = R.range(0, TAU), [x, y] = rim(a, sr), sp = R.range(110, 200);
          ps.spawn(P.SPARK, x, y, Math.cos(a) * sp, Math.sin(a) * sp - 40, R.range(0.2, 0.5));
        }
        if (R.chance(dt * 7)) {
          const a = -Math.PI / 2 + R.range(-1.2, 1.2), [x, y] = rim(a, sr);
          embers.spawn(P.EMBER, x, y, Math.cos(a) * 30, -R.range(20, 50), R.range(0.9, 1.6));
        }
      }
      if (t >= BURN && !collapsing) {
        collapsing = true;
        for (let i = 0; i < 14; i++) {
          const a = R.range(0, TAU), D9 = R.range(26, 48), T = R.range(0.14, 0.2), v = D9 * 3 / (Math.exp(3 * T) - 1);
          ps.spawn(P.STREAK, Math.cos(a) * D9, Y + Math.sin(a) * D9, -Math.cos(a) * v, -Math.sin(a) * v, T, R.chance(0.5) ? WHITE : C[6]);
        }
      }
      if (collapsing && !popped) {
        attract(puffs.list, 0, Y, 14e5, 64, 0.6, 3, dt, (q) => q.k === PK.FLAME ? 1 : 0.35, 200);
      }
      if (t >= POP2 && !popped) {
        popped = true;
        pop();
      }
      for (const r of rings) {
        if (r.delay > 0 || !r.hot || r.th < 3) continue;
        const rr = r.r0 + (r.r1 - r.r0) * (1 - Math.pow(r.life / r.max, 3)), rf = rr > -Y ? Math.sqrt(rr * rr - Y * Y) : 0;
        if (rf > 0)
          for (dustAcc += dt * 60; dustAcc > 1; dustAcc--) {
            const s = R.sign();
            ps.spawn(P.DUST, s * rf + R.range(-2, 2), -R.range(1, 3), s * R.range(20, 50), -R.range(4, 14), R.range(0.4, 0.8), mix(C[2], C[3], R.next()), R.range(1.5, 3));
          }
      }
      for (const a of [lights, rings])
        for (let i = a.length - 1; i >= 0; i--) {
          const q = a[i];
          if (q.delay > 0) q.delay -= dt;
          else if ((q.life -= dt) <= 0) a.splice(i, 1);
        }
      bits.update(dt);
      for (const b of bits.list) {
        if (b.rest && !b.flat) {
          b.flat = true;
          b.a = Math.round(b.a / Math.PI) * Math.PI + R.range(-0.2, 0.2);
          b.y = -1;
        }
        if (b.life < 0.45 && !b.wisp) {
          b.wisp = true;
          puffs.spawn(PK.SOOT, b.x, b.y - 1, R.range(-4, 4), -R.range(8, 16), R.range(0.6, 0.9), R.range(1.4, 2.4));
        }
      }
      puffs.update(dt);
      ps.update(dt);
      embers.update(dt);
    },
    drawBack(p) {
      const k = burning(t);
      for (const r of rings) floorRing(p, C, r, true);
      puffs.draw(p, PK.SOOT, { x: 0, y: Y, k: k * flick2, reach: 84 });
      ps.draw(p, "back");
      if (k > 0) p.glow(0, -3, 74, C[4], 0.24 * Math.min(1, k) * flick2);
    },
    draw(p) {
      const sr = sphereR(t), k = burning(t), L5 = starL(t);
      for (const r of rings) floorRing(p, C, r, false);
      let cr = 0;
      if (t < REL) {
        const q = t / REL, ring3 = 3 + 74 * (1 - ease.inQuad(q));
        const beat4 = 1 + 0.3 * Math.exp(-((t - REL * 0.5) ** 2) / 15e-4) + 0.4 * Math.exp(-((t - REL * 0.8) ** 2) / 15e-4);
        cr = coreR(t) * beat4;
        ringFast(p, 0, Y, ring3, 1, q > 0.7 ? C[6] : C[5], 0.2 + 0.7 * q);
        if (t > REL - 0.07) p.circle(0, Y, 1.6, WHITE);
        else sphere(p, C, cr, t, 0.3 + 0.3 * q);
        halo(p, 0, Y, cr, cr + 14 + 30 * q, C[5], (0.45 + 0.7 * q) * beat4);
        p.glow(0, Y, 60 + 30 * q, C[4], 0.12 + 0.3 * q);
      }
      const fu = (t - REL) / 0.12;
      if (fu >= 0 && fu < 1) {
        const r = 36 * (1 - 0.3 * fu);
        p.circle(0, Y, r + 1.5, C[5], 1.2 - fu);
        p.circle(0, Y, r, fu < 0.35 ? WHITE : C[6], 1.1 - fu);
        if (fu < 0.6) p.circle(0, Y, r * 0.62, WHITE);
      }
      for (const r of rings) {
        if (r.delay > 0) continue;
        const q = r.life / r.max, rr = r.r0 + (r.r1 - r.r0) * (1 - q * q * q), th = Math.max(1, r.th * q + 0.4);
        ringFast(p, 0, Y, rr, th, (v) => r.hot ? v > 0.6 ? WHITE : v > 0.3 ? C[6] : C[5] : v > 0.5 ? C[5] : C[4], (v, g) => Y + Math.sin(g) * rr > 0.5 ? 0 : Math.min(1, q * 1.6));
        if (r.hot) ringLight(p, 0, Y, rr, 4, C[5], 0.4 * q, (x, y) => y < 0.5);
      }
      sphere(p, C, sr, t, t < BURN ? 1 : 1 + 0.5 * clamp((t - BURN) / (POP2 - BURN)));
      const star2 = L5 > 0 ? blackStar(Y, L5, starRot(t), 0.5, 0.4) : null;
      if (star2) {
        const age = t - REL, fr = age < 0.12 ? 36 * (1 - 0.3 * (age / 0.12)) + 1.5 : 0, cut2 = Math.max(fr, sr);
        star2.draw(p, C[0], age < 0.1 ? C[5] : C[4], (x, y) => x * x + (y - Y) ** 2 < cut2 * cut2);
      }
      puffs.draw(p, PK.FLAME);
      for (const b of bits.list) shard(p, b, C, 0, Y, Math.min(1, k) * 0.9);
      ps.draw(p, "front");
      embers.draw(p, "front");
      const pu = (t - POP2) / 0.2;
      if (pu >= 0 && pu < 1) sparkle(p, 0, Y, 12 * (1 - pu), C[6], C[5], 0.7 * (1 - pu));
      for (const l of lights) {
        const q = l.life / l.max;
        p.glow(l.x, l.y, l.r * (0.55 + 0.45 * q), l.c, l.k * q * q);
      }
      if (sr > 1) {
        halo(p, 0, Y, sr - 0.5, sr + 16, C[6], 0.5 * flick2 * Math.min(1, k));
        p.glow(0, Y, sr + 54, C[4], 0.5 * flick2 * Math.min(1, k));
      }
      const B0 = Math.max(sr, cr) + 1;
      if (B0 > 2) unlight(p, -B0, Y - B0, B0, Y + B0, (x, y) => x * x + (y - Y) ** 2 < (Math.max(sr, cr) - 0.5) ** 2);
      if (star2) star2.unlight(p);
    }
  };
}
function floorRing(p, C, r, back) {
  if (r.delay > 0 || !r.hot || r.th < 3) return;
  const q = r.life / r.max, rr = r.r0 + (r.r1 - r.r0) * (1 - q * q * q);
  if (rr <= -Y) return;
  const rf = Math.sqrt(rr * rr - Y * Y);
  band(p, 0, 0.5, rf, 0.16, Math.max(1, 3 * q), Math.min(1, q * 1.5), [C[3], C[4], C[5], C[6]], (g) => Math.sin(g) < 0 === back);
  if (!back) for (const s of [-1, 1]) p.glow(s * rf, -2, 16, C[5], 0.4 * q);
}

// vendor/pixelfx/src/fx/shadow/life-steal.js
var life_steal_exports = {};
__export(life_steal_exports, {
  act: () => act15,
  create: () => create31,
  meta: () => meta44
});
var meta44 = {
  name: "Life steal",
  desc: "A target on the right is struck and bleeds red orbs; they hang a moment, then whip home as comet streaks and flood the caster crimson.",
  tags: ["shadow", "life-steal", "drain", "blood", "heal", "directional", "magic", "one-shot"],
  size: [184, 100],
  origin: [36, 92],
  duration: 2.2,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  options: { palette: ["#14040a", "#3a0a14", "#6a101c", "#a01824", "#d42a30", "#ff5a50", "#ff9a8a", "#ffe6de"], dark: "#2a1040", seed: 11 }
};
var GRASP = { ...READY, crouch: 3, lean: 3, fx: 17, fy: -28, bx: -6, by: -21, ffx: 10, fbx: -9 };
var FED = { turn: 1.15, crouch: 0, lean: -3, hy: -1, fx: -13, fy: -37, bx: 14, by: -37, ffx: -3, fbx: 4 };
var act15 = {
  onBody: true,
  follow: 0,
  target: { x: 104 },
  poses: [
    [-0.46, READY],
    [-0.2, { ...READY, crouch: 4, lean: -2, fx: 3, fy: -27, bx: 8, by: -20 }],
    [0, GRASP, "snap"],
    [0.4, GRASP],
    [0.7, { ...GRASP, fx: 13, fy: -26, lean: 1 }],
    [0.8, { ...FED, crouch: 2 }, "snap"],
    [1.22, FED],
    [1.7, { turn: 1, crouch: 2, fx: -11, fy: -26, bx: 12, by: -26, ffx: -3, fbx: 4 }],
    [2.2, READY]
  ],
  hits: [
    { t: 0.01, stop: 0.07, shake: 0.12, amp: 1, push: 1.6, straw: 12, skin: "red", y: -24 },
    { t: 1.6, push: 0, straw: 0, flash: 0, skin: null }
  ]
};
var TX = 104;
var TY = -24;
var HX = 1;
var HY = -20;
var N6 = 7;
function create31(o) {
  const C = fit(o.palette, 8), R = new Rng(o.seed), A2 = o.actor, floor = () => 0;
  const ps = new Particles({ rng: R, ground: floor, sparks: [WHITE, C[7], C[6], C[5]] });
  const drops = new Drops2({ onLand: (x) => stains.push({ x, t0: t }) }), stains = [], lights = [];
  const orbs = [];
  for (let i = 0; i < N6; i++) {
    const a = -Math.PI / 2 + (i - (N6 - 1) / 2) * 0.4 + R.range(-0.12, 0.12), sp = R.range(100, 170);
    orbs.push({ x: TX, y: TY, vx: Math.cos(a) * sp + 10, vy: Math.sin(a) * sp, home: 0.36 + i * 0.05 + R.range(0, 0.04), trail: [], done: false, at: 0, size: R.range(1.6, 2.4) });
  }
  let t = 0, hit = false, flush2 = 0;
  const light = (x, y, r, c, k, life) => lights.push({ x, y, r, c, k, life, max: life });
  return {
    update(dt) {
      t += dt;
      if (!hit) {
        hit = true;
        light(TX, TY, 54, C[5], 1, 0.35);
        light(TX, TY, 18, WHITE, 1, 0.08);
        for (let i = 0; i < 14; i++) drops.add(TX + R.range(-3, 3), TY + R.range(-3, 3), R.range(-40, 90), R.range(-140, -20), R.chance(0.4) ? 2 : 1);
        for (let i = 0; i < 12; i++) {
          const a = R.range(0, TAU), sp = R.range(80, 170);
          ps.spawn(P.SPARK, TX, TY, Math.cos(a) * sp, Math.sin(a) * sp, R.range(0.15, 0.35));
        }
      }
      for (const b of orbs) {
        if (b.done) continue;
        if (t < b.home) {
          b.vx -= b.vx * 5 * dt;
          b.vy -= b.vy * 5 * dt;
        } else {
          const dx = HX - b.x, dy = HY - b.y, d = Math.hypot(dx, dy) || 1, pull = 2600 * Math.min(1, (t - b.home) * 3);
          b.vx += dx / d * pull * dt;
          b.vy += dy / d * pull * dt;
          b.vx -= b.vx * 2.2 * dt;
          b.vy -= b.vy * 2.2 * dt;
          if (d < 6) {
            b.done = true;
            b.at = t;
            flush2 = Math.min(1.5, flush2 + 0.45);
            light(HX, HY, 30, C[5], 0.8, 0.25);
            for (let i = 0; i < 6; i++) {
              const a = R.range(0, TAU), sp = R.range(40, 100);
              ps.spawn(P.SPARK, HX, HY, Math.cos(a) * sp, Math.sin(a) * sp - 20, R.range(0.12, 0.3));
            }
            for (let i = 0; i < 3; i++) ps.spawn(P.EMBER, HX + R.range(-8, 8), HY + R.range(-6, 14), R.range(-10, 10), -R.range(15, 35), R.range(0.6, 1.1), C[6]);
          }
        }
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.trail.unshift([b.x, b.y]);
        if (b.trail.length > 26) b.trail.pop();
      }
      flush2 -= flush2 * 2.6 * dt;
      for (let i = lights.length - 1; i >= 0; i--) if ((lights[i].life -= dt) <= 0) lights.splice(i, 1);
      for (let i = stains.length - 1; i >= 0; i--) if (t - stains[i].t0 > 0.8) stains.splice(i, 1);
      drops.update(dt);
      ps.update(dt);
    },
    drawBack(p) {
      const k = 1 - smooth(0.1, 0.9, t);
      if (k > 0) {
        p.disc(TX, TY, 6 + t * 10, C[2], 0.5 * k);
        p.glow(TX, TY, 30, C[4], 0.35 * k);
      }
      for (const s of stains) p.dot(s.x, -0.5, C[3], 1 - (t - s.t0) / 0.8);
    },
    draw(p) {
      const fk = Math.min(1, flush2) * (1 - smooth(1.5, 2.05, t));
      if (A2 && fk > 0.03) {
        for (let my = 0; my < A2.h; my++)
          for (let mx = 0; mx < A2.w; mx++) {
            const c0 = A2.pixels[my * A2.w + mx];
            if (!c0) continue;
            const l = luma(c0);
            p.blend(A2.x + mx, A2.y + my, l > 0.6 ? C[6] : l > 0.4 ? C[5] : l > 0.2 ? C[4] : C[3], 0.45 * fk);
          }
        if (fk > 0.12) p.outline(A2.mask, A2.x, A2.y, fk > 0.6 ? C[6] : fk > 0.3 ? C[5] : C[3]);
        p.glow(HX, HY, 28, C[5], 0.45 * fk);
      }
      if (t < 0.12) sparkle(p, TX, TY, 10 * (1 - t / 0.12), C[7], C[5], 0.6);
      const ru = t / 0.28;
      if (ru < 1) ringFast(p, TX, TY, 4 + 16 * ease.outCubic(ru), Math.max(1, 2 * (1 - ru)), ru < 0.4 ? C[7] : C[5]);
      drops.draw(p, C[3], C[6]);
      for (const b of orbs) {
        if (b.done && t - b.at > 0.2) continue;
        const n = b.done ? Math.floor(b.trail.length * (1 - (t - b.at) / 0.2)) : b.trail.length;
        for (let i = n - 1; i >= 1; i--) {
          const u = i / 25, [x0, y0] = b.trail[i - 1], [x1, y1] = b.trail[i];
          p.line(x1, y1, x0, y0, u < 0.15 ? C[7] : u < 0.35 ? C[6] : u < 0.6 ? C[5] : u < 0.8 ? C[4] : C[2]);
          if (i < 7) p.disc(x1, y1, (b.size + 0.4) * (1 - i / 7), u < 0.12 ? C[6] : C[5], 0.8);
          if (i % 6 === 3) p.glow(x1, y1, 6, C[5], 0.2 * (1 - u));
        }
        if (b.done) continue;
        const pulse3 = t < b.home ? 0.8 + 0.2 * Math.sin(t * 30 + b.size * 9) : 1;
        p.circle(b.x, b.y, b.size + 0.9, C[4]);
        p.circle(b.x, b.y, b.size * pulse3, C[6]);
        p.px(b.x - 0.5, b.y - 0.5, WHITE);
        p.glow(b.x, b.y, 9, C[5], 0.5);
      }
      ps.draw(p);
      for (const l of lights) {
        const q = l.life / l.max;
        p.glow(l.x, l.y, l.r * (0.6 + 0.4 * q), l.c, l.k * q * q);
      }
    }
  };
}

// vendor/pixelfx/src/fx/spawn/summon-rise.js
var summon_rise_exports = {};
__export(summon_rise_exports, {
  create: () => create32,
  meta: () => meta45
});
var meta45 = {
  name: "Summon rise",
  desc: "A rune circle burns into the floor, the ground bursts, and a horned brute heaves up out of it through dust and rubble, lit from below, until its eyes flare.",
  tags: ["spawn", "summon", "demon", "rise", "runes", "dust", "rubble", "ground", "one-shot"],
  size: [176, 116],
  origin: [88, 94],
  duration: 4.6,
  loop: false,
  fps: 30,
  bg: "ground",
  options: {
    palette: ["#1a0608", "#3d0c0c", "#7a1a10", "#c0381a", "#f06a1e", "#ffae3a", "#ffe08a", "#ffffff"],
    body: ["#060409", "#0e0913", "#170f1e", "#211628", "#2d2036"],
    horn: ["#0c080c", "#201820", "#352a32", "#4e3f48", "#6e5c64"],
    stone: ["#1a1424", "#2b2639", "#4a4263", "#6c6488", "#9a91b4"],
    seed: 9
  }
};
var SOOT8 = hex("#2a1e2a");
var IGN = 0.5;
var RUNES = 0.78;
var BREAK2 = 1.05;
var EYES2 = 2.3;
var FADE3 = 3.4;
var SY6 = 0.3;
var R03 = 36;
var R12 = 27;
var PARTS = ["head", "horns", "arms", "shoulders", "chest", "waist", "legs", "tail"];
function beast() {
  const W3 = 46, H4 = 46, N7 = W3 * H4, C = 22.5, parts = PARTS.map(() => new Uint8Array(N7));
  let cur;
  const put = (x, y) => {
    x = Math.round(x), y = Math.round(y);
    if (x >= 0 && y >= 0 && x < W3 && y < H4) cur[y * W3 + x] = 1;
  };
  const ell = (cx, cy, rx, ry) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
        if (dx * dx + dy * dy <= 1) put(x, y);
      }
  };
  const stroke2 = (pts, r0, r1) => {
    const L5 = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) total += L5[i - 1] = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    for (let i = 1, acc = 0; i < pts.length; acc += L5[i - 1], i++) {
      const n = Math.ceil(L5[i - 1] * 3) + 1;
      for (let j = 0; j <= n; j++) {
        const u = j / n, r = r0 + (r1 - r0) * ((acc + L5[i - 1] * u) / total);
        ell(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u, r, r);
      }
    }
  };
  const [HEAD2, HORNS, ARMS, SHOULDERS, CHEST, WAIST, LEGS, TAIL2] = parts;
  for (const s of [-1, 1]) {
    const X = (d) => C + s * d;
    cur = HORNS;
    stroke2([[X(4), 11], [X(8), 8], [X(12), 6.5], [X(15), 4], [X(16), 1.5], [X(15.2), 0]], 2.3, 0.45);
    cur = SHOULDERS;
    ell(X(10), 16, 7, 5);
    ell(X(8.5), 19.5, 5.5, 4.2);
    cur = ARMS;
    stroke2([[X(14.5), 16.5], [X(17.5), 22], [X(18.5), 28]], 4, 3.2);
    stroke2([[X(18.5), 28], [X(19), 33], [X(19.2), 36.5]], 3.4, 2.8);
    ell(X(19.2), 37.8, 3, 2.3);
    stroke2([[X(17.2), 39], [X(16.6), 41.8]], 0.9, 0.4);
    stroke2([[X(19.2), 39.5], [X(19.3), 42.6]], 0.9, 0.4);
    stroke2([[X(21.2), 38.8], [X(22), 41.4]], 0.9, 0.4);
    cur = LEGS;
    stroke2([[X(5.5), 31], [X(8), 37], [X(7.5), 42]], 4, 3);
    ell(X(8.5), 44.3, 4.2, 1.7);
  }
  cur = TAIL2;
  stroke2([[C, 30], [C + 0.5, 36], [C + 2.5, 41.5], [C + 7, 44.6], [C + 12.5, 44.2], [C + 14.5, 42.5]], 2.3, 0.6);
  cur = CHEST;
  ell(C, 22.5, 8.2, 7.5);
  cur = WAIST;
  ell(C, 29.5, 6.2, 4.5);
  cur = HEAD2;
  ell(C, 12.5, 5.2, 4.6);
  ell(C, 16, 4.2, 2.8);
  const part = new Uint8Array(N7);
  for (let i = 0; i < N7; i++) for (let k = 0; k < parts.length; k++) if (parts[k][i]) {
    part[i] = k + 1;
    break;
  }
  const on = (x, y) => x >= 0 && y >= 0 && x < W3 && y < H4 && part[y * W3 + x] > 0;
  const blur = (src) => {
    let a = Float32Array.from(src), b = new Float32Array(N7);
    for (let pass = 0; pass < 2; pass++) {
      for (let y = 0; y < H4; y++)
        for (let x = 0; x < W3; x++) {
          let s = 0;
          for (let d = -2; d <= 2; d++) s += x + d >= 0 && x + d < W3 ? a[y * W3 + x + d] : 0;
          b[y * W3 + x] = s / 5;
        }
      for (let y = 0; y < H4; y++)
        for (let x = 0; x < W3; x++) {
          let s = 0;
          for (let d = -2; d <= 2; d++) s += y + d >= 0 && y + d < H4 ? b[(y + d) * W3 + x] : 0;
          a[y * W3 + x] = s / 5;
        }
    }
    return a;
  };
  const amb = new Float32Array(N7), down = new Float32Array(N7), rim = new Float32Array(N7), crease = new Uint8Array(N7);
  parts.forEach((pm, k) => {
    const B3 = blur(pm), at3 = (x, y) => x >= 0 && y >= 0 && x < W3 && y < H4 ? B3[y * W3 + x] : 0;
    for (let y = 0; y < H4; y++)
      for (let x = 0; x < W3; x++) {
        const i = y * W3 + x;
        if (part[i] !== k + 1) continue;
        const gx = at3(x + 1, y) - at3(x - 1, y), gy = at3(x, y + 1) - at3(x, y - 1), g = Math.hypot(gx, gy) || 1e-6;
        const ox = -gx / g, oy = -gy / g, e = clamp(g / 0.28);
        amb[i] = 0.42 + e * (0.4 * Math.max(0, -oy) + 0.14 * Math.max(0, -ox) - 0.3 * Math.max(0, oy) - 0.08 * Math.max(0, ox));
        down[i] = e * Math.max(0, oy) * (Math.abs(x + 0.5 - C) < 7 && y > 27 ? 0.3 : 1);
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const j = (y + dy) * W3 + x + dx;
          if (on(x + dx, y + dy) && part[j] > k + 1) crease[i] = 1;
        }
      }
  });
  for (let y = 0; y < H4; y++)
    for (let x = 0; x < W3; x++) {
      if (!on(x, y)) continue;
      const k = !on(x, y + 1) ? 1 : !on(x, y + 2) ? 0.5 : 0;
      rim[y * W3 + x] = Math.abs(x + 0.5 - C) < 7 && y > 27 ? k * 0.3 : k;
    }
  const outline = [];
  for (let y = -1; y <= H4; y++)
    for (let x = -1; x <= W3; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) outline.push([x, y]);
  const eyes2 = [], tusks = [];
  for (const s of [-1, 1]) {
    eyes2.push([Math.round(C + s * 2.2 - 0.5), 12], [Math.round(C + s * 3.2 - 0.5), 12]);
    tusks.push([Math.round(C + s * 3.4 - 0.5), 16], [Math.round(C + s * 3.6 - 0.5), 15]);
  }
  return { w: W3, h: H4, part, amb, down, rim, crease, outline, eyes: eyes2, tusks, glints: [[Math.round(C - 2.7 - 0.5) - W3 / 2, 12 - H4], [Math.round(C + 2.7 - 0.5) - W3 / 2, 12 - H4]] };
}
var BEAST = beast();
var GLYPHS = [
  [[[0, -2], [0, 2]], [[-1.5, -1], [1.5, 1]]],
  [[[-1.5, 2], [0, -2], [1.5, 2]], [[-0.8, 0.4], [0.8, 0.4]]],
  [[[-1.5, -2], [-1.5, 2], [1.5, 2]], [[0, -2], [1.5, -0.5]]],
  [[[0, -2], [0, 2]], [[0, -2], [1.6, -0.6], [0, 0.6]]],
  [[[-1.5, -2], [1.5, 2]], [[1.5, -2], [-1.5, 2]], [[-1.5, 0], [1.5, 0]]],
  [[[-1.4, -2], [1.4, -2], [-1.4, 2], [1.4, 2]]]
];
function create32(o) {
  const C = fit(o.palette, 8), SH = fit(o.body, 5), HR = fit(o.horn, 5), ST = fit(o.stone, 5), DUST3 = mix(ST[2], hex("#7a6c78"), 0.45), R = new Rng(o.seed), floor = () => 0;
  const ps = new Particles({ rng: R, ground: floor, sparks: [C[6], C[5], C[4], C[3]] });
  const RUB = [ST[0], ST[1], mix(ST[2], C[2], 0.3), mix(ST[3], C[4], 0.3), mix(ST[4], C[5], 0.35)];
  const rocks = new Bits({ ground: floor }), lights = new Lights();
  const runes = Array.from({ length: 12 }, (_, i) => ({ a: i / 12 * TAU + 0.13, g: GLYPHS[(i * 5 + 2) % GLYPHS.length] }));
  const cracks3 = [];
  for (let i = 0; i < 7; i++) {
    let a = i / 7 * TAU + R.range(-0.25, 0.25), r = 3;
    const pts = [[0, 0]];
    const len2 = R.range(R12 * 0.6, R12 * 1.05);
    while (r < len2) {
      r += R.range(2, 4);
      a += R.range(-0.3, 0.3);
      pts.push([Math.cos(a) * r, Math.sin(a) * r * SY6]);
    }
    cracks3.push(pts);
  }
  const rise = (t2) => {
    if (t2 < BREAK2) return 0;
    const a = ease.outCubic(clamp((t2 - BREAK2) / 0.4)) * 0.56, sag = 0.04 * Math.sin(Math.PI * clamp((t2 - BREAK2 - 0.42) / 0.3));
    const b = ease.outBack(clamp((t2 - BREAK2 - 0.62) / 0.45), 1.4) * 0.44;
    return a - sag + b;
  };
  const heat2 = (t2) => smooth(0, IGN, t2) * (1 - smooth(FADE3, FADE3 + 0.8, t2)) * (1 - 0.25 * smooth(EYES2 + 0.2, EYES2 + 0.9, t2)) * (0.85 + 0.15 * noise(t2 * 9, 3) + 0.5 * Math.exp(-((t2 - BREAK2) ** 2) / 0.02) + 0.3 * Math.exp(-((t2 - EYES2) ** 2) / 0.01));
  let t = 0;
  const done = {};
  const left = (a, b) => Math.max(0.05, Math.min(R.range(a, b), meta45.duration - 0.1 - t));
  const once = (k, at3) => !done[k] && t >= at3 && (done[k] = true);
  const topEdge = () => {
    const off = BEAST.h * (1 - rise(t)), pts = [];
    for (let x = 0; x < BEAST.w; x++)
      for (let y = 0; y < BEAST.h; y++)
        if (BEAST.part[y * BEAST.w + x]) {
          const ly = y - BEAST.h + off;
          if (ly < 0) pts.push([x - BEAST.w / 2, ly]);
          break;
        }
    return pts;
  };
  return {
    update(dt) {
      t += dt;
      const h = heat2(t);
      if (t < IGN) {
        const ph = t / IGN * Math.PI;
        for (const s of [-1, 1]) {
          const a = Math.PI / 2 + s * ph;
          const y = Math.sin(a) * R03 * SY6;
          if (R.chance(0.5)) y < -0.5 ? ps.spawn(P.SPARK, Math.cos(a) * R03, y, R.range(-40, 40), -R.range(40, 130), R.range(0.2, 0.45)) : ps.spawn(P.EMBER, Math.cos(a) * R03, y, R.range(-20, 20), -R.range(30, 70), R.range(0.3, 0.6), C[6], 1.4);
        }
      }
      if (t > 0.2 && t < FADE3 + 0.6 && R.chance(0.2 * h)) {
        const a = R.range(0, TAU), r = R.pick([R03, R12, R03]);
        ps.spawn(P.EMBER, Math.cos(a) * r, Math.sin(a) * r * SY6, R.range(-10, 10), -R.range(20, 50), left(0.8, 1.6), C[5], R.range(1, 1.8));
      }
      if (t > 0.15 && R.chance(0.4 * Math.min(1, h))) {
        const a = R.range(0, TAU), r = R.chance(0.7) ? R03 : R12;
        if (t < IGN ? Math.abs((a - Math.PI / 2 + Math.PI * 3) % TAU - Math.PI) < t / IGN * Math.PI : true)
          ps.spawn(P.FIRE, Math.cos(a) * r, Math.sin(a) * r * SY6 - 0.5, R.range(-4, 4), -R.range(6, 16), R.range(0.18, 0.4), 0, R.range(0.8, 1.6) * Math.min(1, h), 0, R.chance(0.25) ? PF.SMOKES : 0);
      }
      if (t > 0.3 && t < FADE3 + 0.4 && R.chance(0.05 * h)) {
        const a = R.range(0, TAU);
        ps.spawn(P.SMOKE, Math.cos(a) * R03 * 0.9, Math.sin(a) * R03 * SY6 - 1, R.range(-4, 4), -R.range(12, 24), left(1.4, 2.2), 0, R.range(2.2, 3.4));
      }
      if (once("ign", IGN)) lights.add(0, -4, 60, C[4], 0.55, 0.5);
      if (once("runes", RUNES)) lights.add(0, -4, 50, C[5], 0.5, 0.35);
      if (t > RUNES && t < BREAK2 && R.chance(0.35)) ps.spawn(P.GRIT, R.range(-R12, R12), -0.5, R.range(-20, 20), -R.range(40, 120), R.range(0.5, 0.9), R.pick([ST[2], ST[3], ST[4]]), 1);
      if (t > RUNES && t < BREAK2 && R.chance(0.1)) ps.spawn(P.DUST, R.range(-R12, R12), -1, R.range(-12, 12), -R.range(4, 12), R.range(0.4, 0.7), DUST3, R.range(1.5, 2.5));
      if (once("break", BREAK2)) {
        lights.add(0, -18, 64, C[4], 0.9, 0.6);
        lights.add(0, -8, 26, C[6], 0.8, 0.14);
        for (let i = 0; i < 18; i++)
          rocks.add({ kind: B.CHUNK, x: R.range(-14, 14), y: -2, vx: R.range(-75, 75), vy: -R.range(170, 320), g: 1, drag: 0.7, bounce: 0.32, life: R.range(1.6, 2.4), a: R.range(0, TAU), va: R.range(-14, 14), s: R.range(1.3, 3), ramp: RUB });
        for (let i = 0; i < 60; i++) {
          const u = R.range(-1, 1), a = -Math.PI / 2 + u * 0.7, sp = R.range(80, 230) * (1 - 0.4 * Math.abs(u));
          ps.spawn(P.GRIT, u * 10, -1, Math.cos(a) * sp, Math.sin(a) * sp, R.range(1, 1.8), R.pick([ST[2], ST[3], ST[3], ST[4]]), R.chance(0.4) ? 2 : 1);
        }
        for (let i = 0; i < 12; i++) {
          const s = R.sign();
          ps.spawn(P.SMOKE, s * R.range(2, 14), -R.range(1, 5), s * R.range(35, 100), -R.range(4, 24), R.range(1.2, 2), DUST3, R.range(3.5, 6), R.range(0, 0.1), PF.BIG);
        }
        for (let i = 0; i < 4; i++) {
          const s = R.sign();
          ps.spawn(P.SMOKE, s * R.range(10, 18), -R.range(2, 8), s * R.range(10, 30), -R.range(40, 90), R.range(1.4, 2.2), DUST3, R.range(4, 6.5), R.range(0, 0.12), PF.BIG);
        }
        for (let i = 0; i < 24; i++) {
          const a = -Math.PI / 2 + R.range(-1.1, 1.1), sp = R.range(150, 360);
          ps.spawn(P.SPARK, R.range(-6, 6), -2, Math.cos(a) * sp, Math.sin(a) * sp, R.range(0.25, 0.65));
        }
      }
      const rv = rise(t) - rise(t - dt);
      if (t > BREAK2 && t < BREAK2 + 1.2 && rv > 0) {
        if (R.chance(Math.min(0.9, rv * 140))) {
          const e = topEdge();
          if (e.length) {
            const [x, y] = R.pick(e);
            ps.spawn(P.GRIT, x, y, R.range(-25, 25), -R.range(10, 60), R.range(0.8, 1.4), R.pick([ST[2], ST[3], ST[4]]), R.chance(0.3) ? 2 : 1);
          }
        }
        if (R.chance(Math.min(0.8, rv * 70))) {
          const s = R.sign();
          ps.spawn(P.SMOKE, s * R.range(10, 22), -R.range(1, 4), s * R.range(30, 80), -R.range(2, 12), R.range(1, 1.8), DUST3, R.range(3, 5.5), 0, PF.BIG);
        }
      }
      if (once("heave2", BREAK2 + 0.64)) {
        lights.add(0, -10, 56, C[4], 0.6, 0.4);
        for (let i = 0; i < 8; i++)
          rocks.add({ kind: B.CHUNK, x: R.sign() * R.range(10, 22), y: -2, vx: R.sign() * R.range(25, 70), vy: -R.range(90, 180), g: 1, drag: 0.7, bounce: 0.3, life: R.range(1.2, 1.8), a: R.range(0, TAU), va: R.range(-12, 12), s: R.range(1.2, 2.4), ramp: RUB });
      }
      if (once("eyes", EYES2)) {
        for (const [ex, ey] of BEAST.glints) {
          lights.add(ex, ey, 14, C[6], 0.7, 0.3);
          for (let i = 0; i < 5; i++) ps.spawn(P.SPARK, ex, ey, R.range(-90, 90), R.range(-90, 20), R.range(0.15, 0.35));
        }
        for (let i = 0; i < 10; i++) {
          const s = R.sign();
          ps.spawn(P.DUST, s * R.range(8, 20), -1, s * R.range(30, 80), -R.range(3, 10), R.range(0.4, 0.8), DUST3, R.range(1.5, 3));
        }
      }
      if (t > FADE3 + 0.05 && t < FADE3 + 0.75 && R.chance(0.45)) {
        const x = R.int(4, BEAST.w - 5), y = R.int(2, BEAST.h - 4);
        if (BEAST.part[y * BEAST.w + x]) {
          const lx = x - BEAST.w / 2, ly = y - BEAST.h;
          ps.spawn(P.SMOKE, lx, ly, R.range(-6, 6), -R.range(10, 26), left(0.9, 1.5), SOOT8, R.range(2, 3.4));
          if (R.chance(0.3)) ps.spawn(P.EMBER, lx, ly, R.range(-10, 10), -R.range(15, 40), left(0.6, 1.2), C[4], 1);
        }
      }
      rocks.update(dt);
      for (const b of rocks.list)
        if (b.rest && !b.dusted) {
          b.dusted = true;
          for (let i = 0; i < 2; i++) ps.spawn(P.DUST, b.x + R.range(-1.5, 1.5), -0.5, R.sign() * R.range(6, 30), -R.range(2, 12), R.range(0.3, 0.6), DUST3, R.range(1.2, 2.4));
        }
      ps.update(dt);
      lights.update(dt);
    },
    drawBack(p) {
      const h = heat2(t);
      if (h <= 0.01) return;
      p.glow(0, -2, 52, C[4], 0.28 * h);
      p.glow(0, -22, 72, C[4], 0.1 * h);
      p.glow(0, -1, 22, C[5], 0.2 * h);
      const ck = smooth(RUNES, BREAK2, t) * (1 - smooth(FADE3, FADE3 + 0.7, t));
      if (ck > 0)
        for (const pts of cracks3)
          for (let i = 1; i < pts.length; i++) {
            const u = i / pts.length;
            if (u > ck * 1.1) break;
            const cool = smooth(BREAK2 + 0.1, BREAK2 + 1.1, t), ci = Math.round(6 - u * 2 - cool * 2.6);
            p.line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], C[clamp(ci, 2, 6)], 1);
          }
      const n = 220, prog = clamp(t / IGN) * Math.PI;
      for (let j = 0; j < n; j++) {
        const a = j / n * TAU, d = Math.abs((a - Math.PI / 2 + Math.PI * 3) % TAU - Math.PI);
        if (d > prog) continue;
        const fresh = prog - d < 0.25 && t < IGN + 0.1, f = noise(a * 6 + t * 5, 4) * 0.5 + 0.5, k = h * (0.7 + 0.5 * f);
        const ca = Math.cos(a), sa = Math.sin(a);
        p.dot(ca * R03, sa * R03 * SY6, fresh ? WHITE : k > 0.95 ? C[6] : k > 0.6 ? C[5] : k > 0.35 ? C[4] : C[3]);
        p.dot(ca * (R03 + 2.2), sa * (R03 + 2.2) * SY6, k > 0.8 ? C[4] : C[3], 0.9);
        if (t > RUNES - 0.15) p.dot(ca * R12, sa * R12 * SY6, k > 0.9 ? C[5] : k > 0.5 ? C[4] : C[3], smooth(RUNES - 0.15, RUNES + 0.05, t));
        if (j % 11 === 0) p.glow(ca * R03, sa * R03 * SY6, 9, C[4], 0.22 * k);
      }
      const rk = smooth(RUNES - 0.1, RUNES + 0.15, t);
      if (rk > 0)
        for (const r of runes) {
          const k = h * rk * (0.75 + 0.35 * noise(t * 4 + r.a * 5, 8)), mid = (R03 + R12) / 2 + 0.5, ta = [-Math.sin(r.a), Math.cos(r.a)], na = [Math.cos(r.a), Math.sin(r.a)];
          const proj = ([u, v]) => [na[0] * mid + ta[0] * u * 1.1 + na[0] * v, (na[1] * mid + ta[1] * u * 1.1 + na[1] * v) * SY6];
          for (const stroke2 of r.g)
            for (let i = 1; i < stroke2.length; i++) {
              const [x0, y0] = proj(stroke2[i - 1]), [x1, y1] = proj(stroke2[i]);
              p.line(x0, y0, x1, y1, k > 0.9 ? C[6] : k > 0.55 ? C[5] : C[4], Math.min(1, k * 1.5));
            }
        }
      const hole = smooth(BREAK2 - 0.05, BREAK2 + 0.15, t) * (1 - smooth(BREAK2 + 0.95, BREAK2 + 1.5, t));
      if (hole > 0) {
        const hw = 15 * hole;
        p.shade(-hw - 1, -1, hw + 1, 4, (x, y, out) => {
          const d = Math.hypot(x / hw, (y - 0.5) / 3.2);
          if (d > 1) return;
          out.c = d > 0.86 ? C[4] : d > 0.62 ? C[1] : C[0];
        });
        p.glow(0, 0, 24, C[5], 0.3 * hole * h);
      }
      ps.draw(p, "back");
    },
    draw(p) {
      const r = rise(t), off = BEAST.h * (1 - r), h = heat2(t), fade = smooth(FADE3 + 0.1, FADE3 + 0.8, t);
      if (r > 0) {
        const W3 = BEAST.w, H4 = BEAST.h, x0 = -W3 / 2, oy = off - H4, k = Math.min(1, h);
        const gone = (x, y) => fade > 0 && fade > 0.06 + 0.86 * (0.55 * (1 - y / H4) + 0.45 * rand(x, y, 3));
        for (const [x, y] of BEAST.outline) if (y + oy < 0 && !gone(x, Math.min(H4 - 1, Math.max(0, y)))) p.px(x0 + x, y + oy, SH[0]);
        for (let y = 0; y < H4; y++) {
          const ly = y + oy;
          if (ly >= 0) break;
          const upRim = Math.exp(ly / 17) * k, upPlane = Math.exp(ly / 19) * k;
          for (let x = 0; x < W3; x++) {
            const i = y * W3 + x, pt = BEAST.part[i];
            if (!pt || gone(x, y)) continue;
            const ramp3 = pt === 2 ? HR : SH, a = BEAST.amb[i];
            let si = BEAST.crease[i] ? 0 : a > 0.74 ? 4 : a > 0.56 ? 3 : a > 0.36 ? 2 : 1;
            if (pt === 2 && si > 0) si = Math.min(4, si + (y < 3 ? 2 : 1));
            const Lr = BEAST.rim[i] * upRim, Lp = BEAST.down[i] * upPlane * 0.6;
            let c = ramp3[si];
            if (Lr > 0.7) c = C[5];
            else if (Lr > 0.48) c = C[4];
            else if (Lr > 0.3 || Lp > 0.42) c = C[3];
            else if (Lr > 0.17 || Lp > 0.26) c = mix(C[2], ramp3[si], 0.3);
            else if (Lr > 0.08 || Lp > 0.12) c = mix(ramp3[si], C[1], 0.6);
            p.px(x0 + x, ly, c);
          }
        }
        for (const [x, y] of BEAST.tusks) if (y + oy < 0 && !gone(x, y)) p.px(x0 + x, y + oy, mix(HR[4], C[4], 0.35 * k));
        for (const [x, y] of BEAST.eyes) if (y + oy < 0 && !gone(x, y)) p.px(x0 + x, y + oy, t > EYES2 - 0.05 ? t < EYES2 + 0.1 ? WHITE : C[6] : t > BREAK2 + 0.5 ? C[2] : SH[0]);
        if (t > EYES2 - 0.05) {
          const k2 = (1 - smooth(FADE3 + 0.6, FADE3 + 1, t)) * (0.85 + 0.15 * Math.sin(t * 13));
          for (const [ex, ey0] of BEAST.glints) {
            const ey = ey0 + off;
            if (ey >= 0) continue;
            p.glow(ex + 0.5, ey, 6, C[5], 0.5 * k2);
            const g = (t - EYES2) / 0.3;
            if (g > 0 && g < 1) {
              const L5 = 9 * Math.pow(1 - g, 1.5);
              p.line(ex - L5, ey, ex + L5, ey, (u) => Math.abs(u - 0.5) < 0.18 ? WHITE : Math.abs(u - 0.5) < 0.35 ? C[6] : C[5]);
              if (g < 0.4) p.line(ex, ey - 2 * (1 - g), ex, ey + 2 * (1 - g), C[6]);
            } else if (fade > 0.6 && k2 > 0.05) p.px(ex, ey, C[6]);
          }
        }
        p.glow(0, -6, 30, C[4], 0.25 * h * r);
      }
      rocks.draw(p);
      ps.draw(p, "front");
      lights.draw(p);
    }
  };
}

// vendor/pixelfx/src/fx/critters/flying-skull.js
var flying_skull_exports = {};
__export(flying_skull_exports, {
  draw: () => draw14,
  drawBack: () => drawBack10,
  meta: () => meta46
});

// vendor/pixelfx/src/fx/critters/_lib.js
var shift2 = (t, D9, seed2 = 1) => wrap(t + (seed2 - 1) * 0.618 * D9, D9);
var lnoise2 = (t, D9, F, off = 0, seed2 = 0) => tileNoise(t / D9 * F + off, 0.5, F, 0, seed2);
function toss(x, y, vx, vy, age, g, floor = 0) {
  const tl = g > 0 ? (-vy + Math.sqrt(Math.max(0, vy * vy + 2 * g * (floor - y)))) / g : Infinity;
  if (age < tl) return { x: x + vx * age, y: y + vy * age + 0.5 * g * age * age, vx, vy: vy + g * age, landed: false, at: tl, lx: x + vx * tl };
  return { x: x + vx * tl, y: floor, vx: 0, vy: 0, landed: true, at: tl, lx: x + vx * tl };
}
var Grid = class {
  constructor(x0, y0, w, h) {
    this.x0 = Math.floor(x0);
    this.y0 = Math.floor(y0);
    this.w = w;
    this.h = h;
    this.c = new Uint32Array(w * h);
    this.a = new Float32Array(w * h);
    this.tag = new Uint8Array(w * h);
    this.o = { a: 1, t: 0 };
  }
  idx(x, y) {
    const ix = Math.floor(x) - this.x0, iy = Math.floor(y) - this.y0;
    return ix < 0 || iy < 0 || ix >= this.w || iy >= this.h ? -1 : iy * this.w + ix;
  }
  /** Paint a cell: color c, alpha a (below 1 is drawn translucent), tag (any 0..255 label for later passes). */
  set(x, y, c, a = 1, tag = 0) {
    const i = this.idx(x, y);
    if (i >= 0 && c) this.c[i] = c, this.a[i] = a, this.tag[i] = tag;
  }
  get(x, y) {
    const i = this.idx(x, y);
    return i < 0 ? 0 : this.c[i];
  }
  tagAt(x, y) {
    const i = this.idx(x, y);
    return i < 0 ? 0 : this.tag[i];
  }
  erase(x, y) {
    const i = this.idx(x, y);
    if (i >= 0) this.c[i] = 0;
  }
  /**
   * fn(x, y, out) at each cell center in the box returns a color (or 0 / undefined to leave it); it may set
   * out.a (alpha) and out.t (tag).
   */
  shade(x0, y0, x1, y1, fn) {
    const o = this.o;
    for (let y = Math.floor(y0); y <= Math.floor(y1); y++)
      for (let x = Math.floor(x0); x <= Math.floor(x1); x++) {
        o.a = 1;
        o.t = 0;
        const c = fn(x + 0.5, y + 0.5, o);
        if (c) this.set(x, y, c, o.a, o.t);
      }
  }
  /** Filled ellipse; c may be fn(nx, ny) of the normalized offset (-1..1), returning a color. */
  ellipse(cx, cy, rx, ry, c, a = 1) {
    if (rx <= 0 || ry <= 0) return;
    this.shade(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, o) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return 0;
      o.a = a;
      return typeof c === "function" ? c(nx, ny) : c;
    });
  }
  /** 1 px line; c may be fn(u). */
  line(x0, y0, x1, y1, c, a = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) this.set(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, typeof c === "function" ? c(i / n) : c, a);
  }
  /** A line of discs, r may be fn(u): tails, tentacles, legs. c may be fn(u, v) with v 0 center .. 1 edge. */
  tube(pts, r, c, a = 1) {
    for (let k = 1; k < pts.length; k++) {
      const [ax, ay] = pts[k - 1], [bx, by] = pts[k], L5 = Math.max(1, Math.hypot(bx - ax, by - ay));
      for (let s = 0; s <= L5; s += 0.5) {
        const u = (k - 1 + s / L5) / (pts.length - 1), rr = typeof r === "function" ? r(u) : r;
        const x = ax + (bx - ax) * s / L5, y = ay + (by - ay) * s / L5;
        if (rr < 0.75) {
          this.set(x, y, typeof c === "function" ? c(u, 0) : c, a);
          continue;
        }
        this.shade(x - rr, y - rr, x + rr, y + rr, (px, py, o) => {
          const d = Math.hypot(px - x, py - y) / rr;
          o.a = a;
          return d > 1 ? 0 : typeof c === "function" ? c(u, d) : c;
        });
      }
    }
  }
  /** Filled polygon (even-odd); c may be fn(x, y). */
  poly(pts, c, a = 1) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const [x, y] of pts) x0 = Math.min(x0, x), x1 = Math.max(x1, x), y0 = Math.min(y0, y), y1 = Math.max(y1, y);
    const n = pts.length;
    this.shade(x0, y0, x1, y1, (x, y, o) => {
      let inside = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const [xi, yi] = pts[i], [xj, yj] = pts[j];
        if (yi > y !== yj > y && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      o.a = a;
      return inside ? typeof c === "function" ? c(x, y) : c : 0;
    });
  }
  /**
   * A sprite from strings, its pixel (ax, ay) placed at (X, Y). opts: { sx, sy (scale), rot, flip }.
   * Scaled or turned sprites are resampled nearest-neighbour, so they stay hard pixels.
   */
  sprite(rows, pal, X, Y2, { ax = 0, ay = 0, sx = 1, sy = 1, rot = 0, flip = false } = {}) {
    const H4 = rows.length, W3 = rows[0].length, cache = {};
    const col = (ch) => ch in cache ? cache[ch] : cache[ch] = pal[ch] === void 0 ? 0 : hex(pal[ch]);
    if (sx === 1 && sy === 1 && rot === 0) {
      for (let r = 0; r < H4; r++)
        for (let q = 0; q < W3; q++) {
          const ch = rows[r][flip ? W3 - 1 - q : q];
          if (ch === "." || ch === " ") continue;
          const c = col(ch);
          if (c) this.set(Math.round(X - (flip ? W3 - 1 - ax : ax)) + q, Math.round(Y2 - ay) + r, c);
        }
      return;
    }
    const cs = Math.cos(rot), sn = Math.sin(rot);
    const R = Math.hypot(Math.max(ax, W3 - ax) * Math.abs(sx), Math.max(ay, H4 - ay) * Math.abs(sy)) + 1;
    this.shade(X - R, Y2 - R, X + R, Y2 + R, (x, y) => {
      const dx = x - X, dy = y - Y2, u = (dx * cs + dy * sn) / sx, v = (-dx * sn + dy * cs) / sy;
      let q = Math.floor(ax + u), r = Math.floor(ay + v);
      if (q < 0 || r < 0 || q >= W3 || r >= H4) return 0;
      if (flip) q = W3 - 1 - q;
      const ch = rows[r][q];
      return ch === "." || ch === " " ? 0 : col(ch);
    });
  }
  /**
   * How deep each filled cell sits: 1 on the edge (next to an empty cell, 4-neighbour), 2 one in, ... up to max.
   * Returns a Uint8Array over the grid (0 where empty); depth(x, y) reads it.
   */
  depths(max = 4) {
    const { w, h, c } = this, d = new Uint8Array(w * h), q = [];
    for (let i = 0; i < w * h; i++) {
      if (!c[i]) continue;
      const x = i % w, y = i / w | 0;
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1 || !c[i - 1] || !c[i + 1] || !c[i - w] || !c[i + w]) d[i] = 1, q.push(i);
    }
    for (let k = 0; k < q.length; k++) {
      const i = q[k], v = d[i];
      if (v >= max) continue;
      for (const j of [i - 1, i + 1, i - w, i + w]) if (j >= 0 && j < w * h && c[j] && !d[j]) d[j] = v + 1, q.push(j);
    }
    for (let i = 0; i < w * h; i++) if (c[i] && !d[i]) d[i] = max;
    this.d = d;
    return d;
  }
  depth(x, y) {
    const i = this.idx(x, y);
    return i < 0 || !this.d ? 0 : this.d[i];
  }
  /**
   * Wrap everything drawn so far in a 1 px outline (4-neighbour). c is a color, or fn(x, y, nx, ny) with
   * (nx, ny) the outward direction there (summed from the filled neighbours), so the outline can be picked
   * per side: darker under the light, broken where a highlight touches it. Return 0 to leave a gap.
   */
  outline(c, a = 1) {
    const src = this.c.slice(), w = this.w, h = this.h, fn = typeof c === "function";
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        if (src[i]) continue;
        const l = x > 0 && src[i - 1], r = x < w - 1 && src[i + 1], u = y > 0 && src[i - w], d = y < h - 1 && src[i + w];
        if (!(l || r || u || d)) continue;
        const col = fn ? c(this.x0 + x, this.y0 + y, (l ? 1 : 0) - (r ? 1 : 0), (u ? 1 : 0) - (d ? 1 : 0)) : c;
        if (col) this.c[i] = col, this.a[i] = a, this.tag[i] = 255;
      }
  }
  /** Rework every filled cell: fn(x, y, color, alpha, tag) returns its new color (0 erases it). */
  recolor(fn) {
    for (let i = 0; i < this.w * this.h; i++) {
      if (!this.c[i]) continue;
      this.c[i] = fn(this.x0 + i % this.w, this.y0 + (i / this.w | 0), this.c[i], this.a[i], this.tag[i]) || 0;
    }
  }
  /** Put the grid on the painter, moved by (dx, dy): opaque cells dithered by fade, translucent ones blended. */
  draw(p, fade = 1, dx = 0, dy = 0) {
    const X = this.x0 + Math.round(dx), Y2 = this.y0 + Math.round(dy);
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) {
        const i = y * this.w + x, c = this.c[i];
        if (!c) continue;
        const a = this.a[i];
        if (a >= 0.999) p.dot(X + x, Y2 + y, c, fade);
        else p.blend(X + x, Y2 + y, c, a * fade);
      }
  }
  clear() {
    this.c.fill(0);
    this.tag.fill(0);
    this.d = null;
    return this;
  }
};
var Swarm = class {
  constructor(opts = {}) {
    this.ps = new Particles({ rng: new Rng(1), ...opts });
  }
  begin(t) {
    this.ps.list.length = 0;
    this.ps.t = t;
    return this;
  }
  add(k, x, y, vx, vy, age, life, col = WHITE, size = 1, flag = 0, seed2 = 0) {
    if (age < 0 || age >= life) return;
    this.ps.list.push({ k, x, y, vx, vy, life: life - age, max: life, col: col ? hex(col) : 0, size, seed: seed2, delay: 0, flag });
  }
  draw(p, layer) {
    this.ps.draw(p, layer);
  }
};
var LAYERS3 = [[1, 1, 6], [0.76, 0.86, 4], [0.54, 0.68, 2], [0.3, 0.42, 0]];
function tongue(p, x, y, h, w, sx, t, D9, n, heat2, only = -1) {
  if (h < 1) return;
  const F1 = Math.max(1, Math.round(9 * D9)), F2 = Math.max(1, Math.round(4 * D9));
  for (let li = 0; li < LAYERS3.length; li++) {
    if (only >= 0 && li !== only) continue;
    const [lw, lh, ri] = LAYERS3[li];
    const H4 = h * lh, col = heat2[ri];
    for (let r = 0; r <= H4; r++) {
      const u = r / Math.max(1, H4);
      const half = w * lw * Math.pow(1 - u, 0.85) * Math.min(1, (r + 1.5) / 3.5) + lnoise2(t, D9, F1, r * 0.45, n) * 0.5;
      const cx = x + sx * u * u * lh + lnoise2(t, D9, F2, r * 0.2, n + 7) * u * 1.1;
      if (half < 0.3) continue;
      for (let px = Math.round(cx - half); px <= Math.round(cx + half); px++) p.px(px, Math.round(y - r), col);
    }
  }
}
function firePuff2(p, x, y, k, size, seed2, heat2) {
  const age = 1 - k, n = heat2.length, hot = Math.min(0.999, Math.pow(age, 0.62) + seed2 % 1 * 0.1);
  const idx = Math.min(n - 2, Math.floor(hot * (n - 1)));
  const r = size * (0.55 + 0.45 * Math.min(1, age * 7)) * (1 - age * 0.55), c = heat2[idx];
  if (idx >= n - 2) return p.disc(x, y, r, c, Math.min(1, k * 3) * 0.85);
  p.circle(x, y, r, heat2[Math.min(n - 1, idx + 2)]);
  p.circle(x - r * 0.16, y - r * 0.22, r * 0.78, c);
  if (r > 1.6) p.circle(x, y - r * 0.9, r * 0.42, c);
  if (idx <= 3 && r > 1.8) p.circle(x - r * 0.28, y - r * 0.34, r * 0.36, heat2[Math.max(0, idx - 1)]);
  if (idx < 6) p.glow(x, y, r * 2.4 + 2, c, 0.18 * k);
}
function shadow(p, cx, cy, rx, ry, c, a) {
  if (rx <= 0 || ry <= 0 || a <= 0) return;
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const d = ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2;
      if (d < 1) p.blend(x, y, c, a * (1 - d) ** 0.7);
    }
}
function bounce(x, y, vx, vy, age, g, floor = 0, e = 0.45) {
  let hops = 0;
  for (; hops < 6; hops++) {
    const f = toss(x, y, vx, vy, age, g, floor);
    if (!f.landed) return { x: f.x, y: f.y, vx: f.vx, vy: f.vy, hops, rest: false };
    const vl = vy + g * f.at;
    age -= f.at;
    x = f.lx;
    y = floor - 0.01;
    vx *= 0.7;
    vy = -vl * e;
    if (Math.abs(vy) < 25) break;
  }
  return { x, y: floor - 0.25, vx: 0, vy: 0, hops, rest: true };
}

// vendor/pixelfx/src/fx/critters/flying-skull.js
var meta46 = {
  name: "Flying skull",
  desc: "A cracked bone skull bobs in the air, jaw chattering, eyes burning, a fire roaring off its crown that sheds flame puffs, embers and smoke and throws warm light.",
  tags: ["critter", "skull", "undead", "fire", "flying", "monster", "loop"],
  size: [96, 132],
  origin: [48, 120],
  duration: 2.4,
  loop: true,
  fps: 30,
  bg: "ground",
  options: {
    palette: ["#4a1712", "#8a1f17", "#c9281f", "#f2561d", "#ff8a2a", "#ffc23d", "#ffe26b", "#fff3a6", "#ffffff"],
    bone: ["#1a1114", "#3e2b2a", "#6b5144", "#9e8467", "#cdb892", "#efe2bf", "#fffaea"],
    hover: 40,
    floor: true,
    seed: 1
  }
};
var D7 = meta46.duration;
var GRID2 = new Grid(-14, -20, 28, 40);
var SOCKET = hex("#120a0c");
var SWARM = new Swarm();
function at2(t, hover) {
  const a = t / D7 * TAU;
  return {
    x: 3 * Math.sin(a),
    y: -hover + 3 * Math.sin(2 * a + 0.5),
    vx: 3 * TAU * Math.cos(a) / D7,
    vy: 6 * TAU * Math.cos(2 * a + 0.5) / D7
  };
}
function jaw(t) {
  const ch = Math.max(0, Math.sin(t / D7 * TAU * 22)), b1 = burst(t, 0.15, 0.75), b2 = burst(t, 1.3, 1.95);
  const gape = burst(t, 1.95, 2.3);
  return Math.round(Math.max(ch * 2.4 * Math.max(b1, b2), gape * 3.4));
}
var burst = (t, a, b) => t <= a || t >= b ? 0 : Math.sin(Math.PI * ((t - a) / (b - a))) ** 0.5;
var flick = (t) => 0.74 + 0.16 * lnoise2(t, D7, 18, 0, 1) + 0.1 * lnoise2(t, D7, 46, 0, 2);
var inCranium = (x, y) => (x / 11) ** 2 + ((y + 6) / 10.5) ** 2 <= 1;
var inFace = (x, y) => y >= -3 && y <= 6.5 && Math.abs(x) <= lerp(10.2, 7.2, (y + 3) / 9.5);
var inSkull = (x, y) => inCranium(x, y) || inFace(x, y);
var browY = (x) => -6.6 + (8.5 - Math.abs(x)) * 0.3;
var inSocket = (x, y) => ((Math.abs(x) - 5.1) / 3.3) ** 2 + ((y + 2.9) / 3.3) ** 2 <= 1 && y > browY(x);
var NOSE = [[-1, 1], [0, 1], [-2, 2], [-1, 2], [0, 2], [1, 2], [-2, 3], [1, 3]];
var CRACK3 = [[4, -16], [4, -15], [5, -14], [5, -13], [4, -12], [5, -11], [6, -10], [6, -9]];
var topY = (x) => -6 - 10.5 * Math.sqrt(Math.max(0, 1 - (x / 11) ** 2));
function skull(g, B3, F, open, t) {
  const warm = mix(B3[6], F[6], 0.45), rim = mix(B3[5], F[5], 0.3);
  const lx = -4, ly = -15, lit = (x, y, k) => inSkull(lx + (x - lx) / k, ly + (y - ly) / k);
  g.clear();
  g.shade(-12, -17, 12, 8, (x, y, o) => {
    if (!inSkull(x, y)) return 0;
    let c = lit(x, y, 0.45) ? B3[5] : lit(x, y, 0.74) ? B3[4] : B3[3];
    if (Math.abs(x) > 8.2 && y > -7 && y < -1) c = x < 0 ? B3[3] : B3[2];
    if (!inSkull(x + 2, y + 2.2) || x > 0 && !inSkull(x + 2.6, y)) c = B3[2];
    if (!inSkull(x + 1, y + 1.2) && y > 2) c = B3[1];
    if (!inSkull(x, y - 1.5)) c = Math.abs(x) < 7 ? warm : rim;
    else if (!inSkull(x, y - 2.5) && Math.abs(x) < 6) c = rim;
    if (y > browY(x) - 1.2 && y < browY(x) + 0.4 && Math.abs(x) > 1.6 && Math.abs(x) < 8.6) c = x < 0 ? B3[4] : B3[3];
    if (Math.abs(x) > 6.2 && Math.abs(x) < 9.2 && y > 0 && y < 2) c = x < 0 ? B3[5] : B3[3];
    if (y > 6) {
      if (Math.abs(x) > 6.4) return 0;
      const cx = Math.floor(x), gap = cx === -6 || cx === -3 || cx === 2 || cx === 5;
      c = gap ? B3[1] : y < 7 ? x < 0 ? B3[5] : B3[4] : cx === -1 || cx === 0 ? B3[3] : B3[4];
    }
    return c;
  });
  g.shade(-9, -7, 9, 1, (x, y) => {
    if (!inSocket(x, y)) return 0;
    if (!inSocket(x, y + 1.3)) return mix(B3[2], F[4], 0.55);
    return SOCKET;
  });
  for (const [x, y] of NOSE) g.set(x, y, y === 3 ? B3[1] : SOCKET);
  g.set(-1, 3, B3[2]);
  g.set(0, 3, B3[2]);
  for (const [x, y] of CRACK3) g.set(x, y, B3[1]), g.set(x - 1, y, B3[5]);
  g.set(7, -7, B3[1]);
  g.set(8, -6, B3[1]);
  const jy = 8 + open;
  g.shade(-8, 4, 8, jy + 6, (x, y) => {
    const ax = Math.abs(x);
    if (ax > 6.6 && ax < 8.1 && y > 4 && y < jy + 2) return x < 0 ? B3[3] : B3[2];
    if (y < jy || y > jy + 5.5) return 0;
    const v = y - jy, hw = 7.4 - v * 0.45 - (v > 4 ? (v - 4) * 1.2 : 0);
    if (ax > hw) return 0;
    if (v < 1.5) {
      if (ax > 6) return x < 0 ? B3[4] : B3[3];
      const cx = Math.floor(x), gap = cx === -5 || cx === -2 || cx === 1 || cx === 4;
      return gap ? B3[1] : v < 1 ? B3[5] : B3[4];
    }
    return !inJaw(x + 1.6, y + 1.6, jy) ? B3[1] : v < 2.5 ? x < 0 ? B3[4] : B3[3] : B3[3];
  });
  if (open > 0) for (let y = 8; y < jy; y++) for (let x = -6; x <= 5; x++) g.set(x, y, y === jy - 1 ? mix(SOCKET, F[3], 0.5) : SOCKET);
  g.outline((x, y, nx, ny) => ny < 0 ? mix(B3[0], F[1], 0.75) : B3[0]);
}
function inJaw(x, y, jy) {
  const v = y - jy, hw = 7.4 - v * 0.45 - (v > 4 ? (v - 4) * 1.2 : 0);
  return v >= 0 && v <= 5.5 && Math.abs(x) <= hw;
}
function crown2(seed2) {
  const out = [];
  for (let x = -10; x <= 10; x += 2) out.push({ x, h: 13 + 13 * (1 - (x / 11) ** 2), w: 2.3 + rand(x + 20, seed2, 3) * 0.8, n: 37 + x * 3 + seed2 * 11, front: false });
  for (const s of [-1, 1]) out.push({ x: s * 11, y: -5, h: 10, w: 1.8, n: 61 + s * 13 + seed2 * 5, front: false });
  for (let x = -5; x <= 5; x += 2.5) out.push({ x, h: 5 + 3 * rand(x * 4 + 20, seed2, 5), w: 1.6, n: 91 + x * 5 + seed2 * 7, front: true });
  return out;
}
function height(f, t, k) {
  const leap = Math.max(0, lnoise2(t, D7, 6, f.n * 3.1, 70) - 0.55) * 1.6;
  return (f.h + 0.25 * f.h * lnoise2(t, D7, 8, f.n * 1.7, 5) + f.h * leap) * (0.9 + 0.1 * k);
}
function draw14(p, time, o) {
  const t = shift2(time, D7, o.seed), F = fit(o.palette, 9), heat2 = [...F].reverse(), B3 = fit(o.bone, 7);
  const S = at2(t, o.hover), k = flick(t), lean = clamp(-S.vx / 60, -0.8, 0.8), stretch = clamp(S.vy / 90, -0.3, 0.45);
  const tongues = crown2(o.seed).sort((a, b) => Math.abs(b.x) - Math.abs(a.x));
  const X = Math.round(S.x), Y2 = Math.round(S.y);
  const lick = (f) => lnoise2(t, D7, 5, f.n, 40) * 2 + lean * height(f, t, k) * 0.9 - clamp(f.x * 0.25, -2, 2);
  for (let li = 0; li < 4; li++)
    for (const f of tongues) if (!f.front) tongue(p, X + f.x, Y2 + (f.y ?? topY(f.x) + 3), height(f, t, k) * (1 + stretch), f.w * (1 - 0.25 * Math.abs(lean)), lick(f), t, D7, f.n, heat2, li);
  particles(p, t, o, heat2, F, true);
  const g = GRID2;
  skull(g, B3, F, jaw(t), t);
  g.draw(p, 1, X, Y2);
  for (const s of [-1, 1]) {
    const ex = X + s * 5.1 - 0.5, ey = Y2 - 2.4, fl = 0.75 + 0.25 * lnoise2(t, D7, 30, s * 9, 12);
    p.px(ex, ey, heat2[0]);
    p.px(ex + 1, ey, heat2[1]);
    p.px(ex, ey + 1, heat2[2]);
    p.px(ex + 1, ey + 1, heat2[3]);
    if (fl > 0.8) p.px(ex, ey - 1, heat2[3]), p.px(ex + 1, ey - 1, heat2[5]);
    p.glow(ex + 1, ey + 1, 6, F[5], 0.45 * fl);
    p.glow(ex + 1, ey + 0.5, 3, F[7], 0.5 * fl);
  }
  const open = jaw(t);
  if (open > 0) p.glow(X, Y2 + 8 + open * 0.5, 4 + open * 2, F[5], 0.25 * open);
  for (let i = 0; i < 9; i++) {
    const r = rng(o.seed, i, 21), born = 1.98 + i * 0.03, age = wrap(t - born, D7), L5 = r.range(0.25, 0.45);
    if (age >= L5) continue;
    const S0 = at2(born, o.hover), [x, y] = fly(S0.x + r.range(-3, 3), S0.y + 11, r.range(-22, 22), r.range(40, 75), age, -70, 3.5);
    firePuff2(p, x, y, 1 - age / L5, r.range(1.1, 2), r.next() * 100, heat2);
  }
  for (let li = 0; li < 4; li++)
    for (const f of tongues) if (f.front) tongue(p, X + f.x, Y2 + topY(f.x) + 1.5, height(f, t, k) * (1 + stretch), f.w, lick(f) * 0.6, t, D7, f.n, heat2, li);
  particles(p, t, o, heat2, F, false);
  const br = 0.92 + 0.08 * Math.sin(t / D7 * TAU * 2);
  p.glow(X + lean * 4, Y2 - 20, 74 * br * (0.9 + 0.1 * k), mix(F[4], F[5], 0.5), 0.48 * k);
  p.glow(X, Y2 - 21, 24, F[6], 0.3 * k);
  p.glow(X, Y2 - 15, 9, F[8], 0.16 * k);
}
function particles(p, t, o, heat2, F, back) {
  const sw = SWARM.begin(t);
  sw.ps.sparks = [F[7], F[6], F[4], F[2]];
  if (back) {
    cycle(t, D7, 15, o.seed * 7 + 1, (r) => r.range(1.7, 2.5), (age, L5, r) => {
      const S0 = at2(wrap(t - age, D7), o.hover), x0 = S0.x + r.range(-6, 6), y0 = S0.y - 22 - r.range(0, 8);
      const [x, y] = fly(x0, y0, r.range(-5, 5), -r.range(16, 26), age, -12, 1.2);
      sw.add(P.SMOKE, x + Math.sin(age * 1.3 + r.next() * 6) * 3 * age, y, 0, 0, age, L5, mix(hex("#5b5566"), F[2], 0.3), r.range(2.8, 4.4), PF.BIG);
    });
    sw.draw(p);
    return;
  }
  cycle(t, D7, 40, o.seed * 7 + 2, (r) => r.range(0.18, 0.36), (age, L5, r) => {
    const S0 = at2(wrap(t - age, D7), o.hover), side = r.chance(0.3), a = side ? r.sign() * r.range(0.9, 1.45) : r.range(-0.8, 0.8);
    const x0 = S0.x + Math.sin(a) * 10.5, y0 = S0.y - 6 - Math.cos(a) * 10 - (side ? 0 : r.range(2, 10));
    const [x, y] = fly(x0, y0, r.range(-6, 6) + Math.sin(a) * 6, -r.range(18, 34), age, -95, 3.2);
    firePuff2(p, x + Math.sin(age * 17 + r.next() * 6) * 0.8, y, 1 - age / L5, r.range(1, 2.2), r.next() * 100, heat2);
  });
  cycle(t, D7, 18, o.seed * 7 + 3, 0.26, (age, L5, r) => {
    const S0 = at2(wrap(t - age, D7), o.hover), fx = r.range(-10, 10), x0 = S0.x + fx, y0 = S0.y + topY(fx) - r.range(4, 16) * (1 - Math.abs(fx) / 14);
    const kk = 1 - age / L5, x = x0 + r.range(-3, 3) * age, y = y0 - r.range(12, 20) * age, rr = r.range(0.9, 1.7) * (0.4 + 0.6 * kk);
    p.circle(x, y, rr + 0.6, kk > 0.5 ? heat2[5] : heat2[6]);
    if (kk > 0.35) p.circle(x, y - 0.3, rr * 0.6, kk > 0.7 ? heat2[2] : heat2[4]);
  });
  cycle(t, D7, 24, o.seed * 7 + 4, (r) => r.range(1, 2.4), (age, L5, r) => {
    const S0 = at2(wrap(t - age, D7), o.hover), x0 = S0.x + r.range(-11, 11), y0 = S0.y - r.range(6, 24), s = r.next() * 100;
    const [x, y] = fly(x0, y0, r.range(-22, 22), -r.range(25, 70), age, -20, 1.6);
    sw.add(P.EMBER, x + Math.sin(age * 2.3 + s) * 4 * Math.min(1, age), y, 0, 0, age, L5, F[4], r.chance(0.3) ? 2 : 1, 0, s);
  });
  if (o.floor)
    cycle(t, D7, 5, o.seed * 7 + 5, (r) => r.range(0.9, 1.4), (age, L5, r) => {
      const S0 = at2(wrap(t - age, D7), o.hover), b = bounce(S0.x + r.range(-6, 6), S0.y - r.range(10, 18), r.range(-28, 28), -r.range(50, 110), age, 430, -0.5, 0.42);
      sw.add(P.SPARK, b.x, b.y, b.rest ? 0.1 : b.vx, b.rest ? 0 : b.vy, age, L5, 0, 1, 0, r.next() * 100);
    });
  sw.draw(p);
}
function drawBack10(p, time, o) {
  if (!o.floor) return;
  const t = shift2(time, D7, o.seed), F = fit(o.palette, 9), S = at2(t, o.hover), k = flick(t);
  shadow(p, S.x, 0, 9, 1.6, hex("#0d0a12"), 0.6);
  for (let x = -30; x <= 30; x += 6) p.glow(S.x + x, -1, 20, mix(F[4], F[5], 0.5), 0.15 * k * (1 - Math.abs(x) / 40));
}

// vendor/pixelfx/src/fx/status/poisoned.js
var poisoned_exports = {};
__export(poisoned_exports, {
  act: () => act16,
  actorAlpha: () => actorAlpha5,
  draw: () => draw15,
  drawBack: () => drawBack11,
  meta: () => meta47
});
var meta47 = {
  name: "Poisoned",
  desc: "Sick to the bone: green rolls up the body in waves, dark veins creep from a wound, toxic sweat drips and hisses; every 0.8 s it wobbles, blisters pop and a ring pulses out.",
  tags: ["status", "poison", "toxic", "dot", "debuff", "sick", "loop"],
  size: [72, 64],
  origin: [36, 54],
  duration: 1.6,
  loop: true,
  fps: 30,
  bg: "ground",
  actor: 2,
  options: { palette: ["#0e1d14", "#173320", "#23552e", "#318232", "#55b92f", "#8eea3f", "#cfff63", "#f6ffc2"], veins: "#2c1a3a", seed: 5 }
};
var SICK = { turn: 0.8, crouch: 4, lean: 4, hy: 1, fx: 2, fy: -20, bx: 8, by: -14, ffx: 3, fbx: -3 };
var act16 = {
  onBody: true,
  poses: [[0, { ...SICK, x: -1, crouch: 5, lean: 5 }], [0.2, { ...SICK, x: 0 }], [0.5, { ...SICK, x: 1 }], [0.8, { ...SICK, x: 1, crouch: 5, lean: 5 }], [1, { ...SICK, x: 0 }], [1.3, { ...SICK, x: -1 }], [1.6, { ...SICK, x: -1, crouch: 5, lean: 5 }]]
};
var D8 = meta47.duration;
var TICK = 0.8;
var G2 = 760;
var since2 = (t) => (t % TICK + TICK) % TICK;
var actorAlpha5 = () => 0;
var BODIES = /* @__PURE__ */ new WeakMap();
function body2(a, seed2) {
  let m = BODIES.get(a.mask);
  if (!m) BODIES.set(a.mask, m = /* @__PURE__ */ new Map());
  if (m.has(seed2)) return m.get(seed2);
  const S = shape(a), H4 = S.h, W3 = S.w, R = new Rng(seed2 * 7 + 3);
  const [l, r] = S.rows[Math.round(H4 * 0.6)], wx = r - 1, wy = Math.round(H4 * 0.6);
  const veins = [];
  const walk3 = (x, y, ang, len2, depth) => {
    const pts = [];
    for (let s = 0; s < len2; s++) {
      ang += R.range(-0.5, 0.5);
      x += Math.cos(ang);
      y += Math.sin(ang);
      if (!S.on(Math.round(x), Math.round(y))) break;
      pts.push([Math.round(x), Math.round(y), s / len2]);
      if (depth < 2 && s > 2 && R.chance(0.16)) walk3(x, y, ang + R.sign() * R.range(0.6, 1.1), len2 * 0.55, depth + 1);
    }
    veins.push(pts);
  };
  for (let i = 0; i < 4; i++) walk3(wx, wy, Math.PI + (i / 4 - 0.45) * 2.2, 11, 0);
  const lum = (x, y) => luma(colorAt(a, x, y));
  const skin = S.body.filter(([x, y]) => lum(x, y) > 0.55 && S.on(x - 1, y) && S.on(x + 1, y));
  const pick = (list) => list[Math.floor(R.next() * list.length)];
  const blisters = [0, 1].map(() => [0, 1, 2].map(() => {
    const [x, y] = pick(S.body.filter(([x2, y2]) => y2 > 4 && S.on(x2 - 1, y2) && S.on(x2 + 1, y2) && S.on(x2, y2 - 1)));
    return { x, y, r: R.range(1.1, 1.8) };
  }));
  const E = eyes(a), sweat = [];
  for (const e of E) sweat.push([e.x0 < W3 / 2 ? e.x0 - 1 : e.x1 + 1, e.y0 - 1]);
  for (const side of [-1, 1]) {
    const hand = S.body.filter(([x, y]) => y > H4 * 0.5 && y < H4 * 0.7 && (side < 0 ? x <= l + 1 : x >= r - 1) && !S.on(x, y + 1));
    if (hand.length) sweat.push(hand[0]);
  }
  if (!sweat.length) sweat.push(pick(skin.length ? skin : S.body));
  const out = { veins, wound: [wx, wy], blisters, sweat };
  m.set(seed2, out);
  return out;
}
function offsets(t, H4) {
  const lean = 1.3 * Math.sin(t / D8 * TAU), ph = since2(t), wob = ph < 0.12;
  const w = wob ? Math.sin(ph / 0.12 * Math.PI) : 0;
  return (my) => Math.round(lean * (1 - my / H4) + w * Math.sin(my * 0.42 + ph * 40));
}
function drawBack11(p, t, o) {
  const P2 = fit(o.palette, 8), ph = since2(t);
  const k = ph / 0.55;
  if (k < 1) band(p, 0, 0, 5 + 22 * Math.sqrt(k), 0.18, Math.max(1, 2.5 * (1 - k)), 1 - k, [P2[3], P2[4], P2[5], P2[6]], (g) => Math.sin(g) < 0);
  p.shade(-28, -3, 28, 6, (x, y, out) => {
    const d = Math.hypot(x / 24, (y - 0.5) / 4);
    if (d < 1) out.l = P2[4], out.k = (0.14 + 0.2 * Math.exp(-ph / 0.2)) * (1 - d) * (1 - d);
  });
}
function draw15(p, t, o) {
  const P2 = fit(o.palette, 8), a = o.actor, S = shape(a), H4 = S.h, B3 = body2(a, o.seed), off = offsets(t, H4), ph = since2(t), tick = Math.floor(t / TICK) % 2;
  const vein = hex(o.veins);
  for (const [mx, my] of S.body) {
    const c = colorAt(a, mx, my), l = luma(c), wave = 0.5 + 0.5 * Math.sin(TAU * (my / H4 * 1.6 + t / D8 * 2));
    const sick = P2[clamp(1 + Math.round(l * 6.2), 1, 7)], k2 = 0.22 + 0.4 * wave * wave;
    p.px(a.x + mx + off(my), a.y + my, mix(c, wave > 0.85 && l > 0.4 ? mix(sick, P2[6], 0.3) : sick, k2));
  }
  const grow = smooth(0, D8 * 0.55, t) * (1 - smooth(D8 * 0.62, D8, t)) * 1.15;
  for (const pts of B3.veins)
    for (const [x, y, u] of pts) if (u < grow) p.px(a.x + x + off(y), a.y + y, u > grow - 0.12 ? P2[2] : vein);
  const [wx, wy] = B3.wound;
  p.px(a.x + wx + off(wy), a.y + wy, P2[6]);
  p.px(a.x + wx + off(wy) - 1, a.y + wy, P2[3]);
  p.glow(a.x + wx, a.y + wy, 6, P2[5], 0.3);
  for (const bl of B3.blisters[tick]) {
    const x = a.x + bl.x + off(bl.y), y = a.y + bl.y, grow2 = clamp(ph / 0.16), pop = ph > 0.38;
    if (!pop) {
      const r = bl.r * grow2;
      p.circle(x, y, r + 0.6, P2[3]);
      p.circle(x - 0.2, y - 0.2, r, P2[5]);
      if (r > 0.8) p.px(x - 0.5, y - 0.8, WHITE);
      p.glow(x, y, 4, P2[5], 0.3 * grow2);
    } else if (ph < 0.56) {
      const k2 = (ph - 0.38) / 0.18;
      for (let j = 0; j < 6; j++) {
        const an = j / 6 * TAU + bl.x, d = bl.r + 0.5 + k2 * 3.5;
        p.dot(x + Math.cos(an) * d, y + Math.sin(an) * d - k2 * 2, j % 2 ? P2[6] : P2[5], 1.2 - k2);
      }
      p.glow(x, y, 6, P2[6], 0.4 * (1 - k2));
    }
  }
  B3.sweat.forEach(([sx, sy], i) => {
    const per = D8 / 2, age = ((t - i * 0.37) % per + per) % per, gather = 0.35;
    const x = a.x + sx + 0.5 + off(sy), y0 = a.y + sy;
    if (age < gather) {
      const k3 = age / gather, run = Math.round(k3 * 2);
      p.px(x, y0 + run, k3 > 0.5 ? P2[6] : P2[5]);
      if (k3 > 0.5) p.px(x, y0 + run - 1, P2[4]);
      return;
    }
    const f = age - gather, fallH = -1 - (y0 + 2), tf = Math.sqrt(2 * Math.max(1, fallH) / G2);
    if (f < tf) {
      const y = y0 + 2 + 0.5 * G2 * f * f;
      p.line(x, y - Math.min(3, G2 * f * 0.012), x, y, P2[4]);
      p.px(x, y, P2[6]);
      return;
    }
    const h = f - tf;
    if (h > 0.4) return;
    const k2 = h / 0.4;
    p.line(x - 1 - k2 * 2, -1, x + 1 + k2 * 2, -1, P2[k2 < 0.4 ? 6 : 4], 1.2 - k2);
    for (let j = 0; j < 3; j++) p.dot(x + (j - 1) * (2 + 3 * k2), -2 - j % 2 - 5 * k2 * (1 - k2), P2[6], 1 - k2);
    p.disc(x + Math.sin(k2 * 6) * 1.5, -3 - k2 * 6, 1 + 1.5 * k2, P2[5], 0.35 * (1 - k2));
    p.glow(x, -1.5, 5, P2[5], 0.35 * (1 - k2));
  });
  const k = ph / 0.55;
  if (k < 1) band(p, 0, 0, 5 + 22 * Math.sqrt(k), 0.18, Math.max(1, 2.5 * (1 - k)), 1 - k, [P2[3], P2[4], P2[5], P2[6]], (g) => Math.sin(g) >= 0);
  p.glow(0, a.y + H4 * 0.45, 26, P2[4], 0.14 + 0.2 * Math.exp(-ph / 0.18));
}

// vendor/pixelfx/src/fx/pickups/chest-open.js
var chest_open_exports = {};
__export(chest_open_exports, {
  create: () => create33,
  meta: () => meta48
});
var meta48 = {
  name: "Chest open",
  desc: "A banded chest rattles with gold light leaking from its seam, the lid kicks open, rays fan up, and coins and gems arc out, bounce, glint and get collected.",
  tags: ["pickup", "chest", "treasure", "loot", "reward", "gold", "one-shot"],
  size: [176, 112],
  origin: [88, 96],
  duration: 4.6,
  loop: false,
  fps: 30,
  bg: "ground",
  options: {
    palette: ["#1e1206", "#4a2c08", "#86520c", "#c48412", "#f0b424", "#ffe066", "#fff6c4", "#ffffff"],
    wood: ["#110a10", "#24131a", "#3a1f1f", "#552d24", "#73402c", "#925737", "#b07246"],
    coins: 12,
    seed: 3
  }
};
var GEMS = [
  ["#2a0612", "#6e0f2a", "#b81c3c", "#f0405a", "#ff8a96", "#ffd2d6"],
  ["#06200f", "#0f4a26", "#1a8040", "#34c060", "#8af0a0", "#d8ffe0"],
  ["#0a1030", "#142a70", "#2050c0", "#3a8cf0", "#8ccaff", "#dcf0ff"],
  ["#1a0a2a", "#3e1466", "#6a28a8", "#a050e0", "#d09cff", "#f0e0ff"]
].map((g) => g.map(hex));
var T_OPEN = 0.8;
var T_COLLECT = 2.55;
var T_POOF = 3.3;
var RATTLES = [[0.1, 0.4], [0.32, 0.62], [0.5, 0.8], [0.64, 1]];
var HW = 12;
var FH = 9;
var CS = 0.94;
var SN = 0.34;
var HB = FH / CS;
var LA = 6;
var LB = 5.5;
var STRAPS = [-9, 7];
var L3 = new Layer(40, 44);
var IL = new Layer(16, 16);
function lidRows(th) {
  const best = /* @__PURE__ */ new Map(), ct = Math.cos(th), st = Math.sin(th);
  for (let i = 0; i <= 260; i++) {
    const al = i / 260 * Math.PI, dz = LA + LA * Math.cos(al), dy = LB * Math.sin(al);
    const z = -LA + dz * ct - dy * st, y = HB + dz * st + dy * ct;
    if (y < HB - 0.05) continue;
    let nz = Math.cos(al) / LA, ny = Math.sin(al) / LB;
    const nl = Math.hypot(nz, ny);
    nz /= nl, ny /= nl;
    const Nz = nz * ct - ny * st, Ny = nz * st + ny * ct;
    const v = y * CS + (LA - z) * SN, dep = z * CS + y * SN, row = Math.floor(-v);
    const cur = best.get(row);
    if (!cur || dep > cur.dep) best.set(row, { row, al, dep, out: Nz * CS + Ny * SN > 0, lit: Ny * 0.95 + Nz * 0.3 - 0.2 });
  }
  const rows = [...best.values()].sort((a, b) => a.row - b.row);
  let hi = null;
  for (const r of rows) if (r.out && (!hi || r.lit > hi.lit)) hi = r;
  if (hi && hi.lit > 0.5) hi.crest = true;
  for (const s of [Math.PI / 3, 2 * Math.PI / 3]) {
    let k = null;
    for (const r of rows) if (!k || Math.abs(r.al - s) < Math.abs(k.al - s)) k = r;
    if (k && Math.abs(k.al - s) < 0.4) k.seam = true;
  }
  return rows;
}
var tone = (R, l, steps) => R[steps[l > 0.6 ? 0 : l > 0.25 ? 1 : l > -0.1 ? 2 : l > -0.45 ? 3 : 4]];
var IRON = ["#0e0d16", "#1d1c28", "#2f2e3e", "#474658", "#6a6a7e", "#9898ac"].map(hex);
function paintHoard(C, W3, g) {
  const heat2 = (k) => C[clamp(Math.round(k + g * 2.2), 0, 7)];
  for (let y = -13; y <= -10; y++)
    for (let x = -HW; x < HW; x++) {
      const h = rand(x, y, 7), k = h < 0.18 ? 5 : h < 0.55 ? 4 : 3;
      L3.set(x, y, y === -13 && Math.abs(x + 0.5) > 9 ? W3[2] : heat2(k - (y === -13 ? 1 : 0)));
    }
  for (let x = -9; x < 9; x++) {
    const top = -13 - Math.round(2.2 * Math.pow(Math.cos((x + 0.5) / 10 * (Math.PI / 2)), 1.4));
    for (let y = top; y < -13; y++) L3.set(x, y, heat2(y === top ? 5 : 4 + (rand(x, y, 3) < 0.3 ? 1 : 0)));
  }
}
function paintLid(C, W3, th, g) {
  const rows = lidRows(th), heat2 = (k) => C[clamp(Math.round(k + g * 2.2), 0, 7)], top = rows.length ? rows[0].row : 0;
  for (const r of rows) {
    const u = r.al;
    for (let x = -HW; x < HW; x++) {
      const strap = STRAPS.some((s) => x === s || x === s + 1), left = STRAPS.some((s) => x === s), side = (x + HW + 0.5) / (2 * HW);
      const corner = x === -HW || x === HW - 1;
      let c;
      if (r.out) {
        if (r.row === top && corner && th < 0.6) continue;
        const l = r.lit + 0.2 - side * 0.35 - (r.row === top ? 0.45 : 0);
        if (u < 0.3 || u < 0.55 && x >= -2 && x <= 1) c = tone(C, l + (x >= -2 && x <= 1 ? 0.15 : 0.1), [6, 5, 5, 4, 3]);
        else if (corner) c = x < 0 ? IRON[4] : IRON[2];
        else if (strap) c = tone(IRON, l + (left ? 0.3 : -0.3), [5, 4, 3, 2, 1]);
        else if (r.seam) c = W3[0];
        else {
          c = r.crest && side < 0.62 ? W3[6] : tone(W3, l, [5, 4, 3, 2, 1]);
          if (rand(x >> 1, Math.round(u * 6), 11) < 0.2) c = W3[Math.max(0, W3.indexOf(c) - 1)];
        }
      } else {
        const k = g * Math.pow(u / Math.PI, 1.3);
        if (u < 0.3) c = heat2(1);
        else if (r.seam) c = W3[0];
        else c = k > 0.6 ? mix(W3[4], C[5], 0.3) : k > 0.35 ? W3[3] : k > 0.15 ? W3[2] : W3[1];
        if (corner) c = W3[0];
      }
      L3.set(x, r.row, c);
    }
  }
}
function paintFront(C, W3, g) {
  for (let y = -FH; y <= -1; y++)
    for (let x = -HW; x < HW; x++) {
      const side = (x + HW + 0.5) / (2 * HW);
      let c;
      if (y === -FH) c = side < 0.3 ? C[6] : side < 0.7 ? C[5] : C[4];
      else if (y === -1) c = W3[1];
      else if (y === -5) c = W3[0];
      else {
        const top = y === -8 || y === -4, bot = y === -6 || y === -2;
        c = W3[top ? side < 0.45 ? 4 : 3 : bot ? 2 : 3];
        if (!top && rand(x >> 1, y, 5) < 0.2) c = W3[bot ? 1 : 2];
      }
      if (x === -HW) c = y === -FH ? C[5] : IRON[4];
      if (x === HW - 1) c = y === -FH ? C[3] : IRON[2];
      for (const s of STRAPS) {
        if (x === s && y > -FH) c = y === -7 || y === -3 ? IRON[5] : IRON[4];
        if (x === s + 1 && y > -FH) c = IRON[2];
      }
      L3.set(x, y, c);
    }
  for (let y = -FH; y <= -4; y++)
    for (let x = -2; x <= 1; x++) L3.set(x, y, x === 1 || y === -4 ? C[3] : x === -2 && y === -FH ? C[7] : C[5]);
  const kh = g < 0.15 ? W3[0] : g < 0.4 ? C[4] : g < 0.7 ? C[6] : WHITE;
  L3.set(-1, -7, kh), L3.set(0, -7, kh), L3.set(-1, -6, kh), L3.set(0, -6, scale(kh, 0.85));
}
function paintChest(C, W3, th, g) {
  if (th > 1.2) paintLid(C, W3, th, g), paintHoard(C, W3, g);
  else paintHoard(C, W3, g), paintLid(C, W3, th, g);
  paintFront(C, W3, g);
}
function create33(o) {
  const C = fit(o.palette, 8), W3 = fit(o.wood, 7), R = new Rng(o.seed), floor = () => 0;
  const ps = new Particles({ rng: R, ground: floor, sparks: [C[7], C[6], C[5], C[4]], haze: C[4] });
  const lights = new Lights(), loot = [], rings = [], bits = [];
  const dust = new Particles({ rng: R, sparks: [C[5], C[5], C[4], C[3]] });
  const DUST3 = hex("#5e5068");
  const rays2 = Array.from({ length: 9 }, (_, i) => {
    const u = i / 8 * 2 - 1;
    return { a: u * 1.05 + R.range(-0.06, 0.06), len: R.range(46, 64) * (1.2 - 0.4 * Math.abs(u)), w: R.range(0.035, 0.08), d: R.range(0, 0.06), f: R.range(5, 10), ph: R.range(0, TAU) };
  });
  const n = o.coins;
  for (let i = 0; i < n + 4; i++) {
    const gem = i >= n, s = i % 2 ? 1 : -1, a = s * R.range(0.1, 0.5), sp = R.range(190, 270);
    loot.push({
      gem,
      G: gem ? GEMS[(i - n) % GEMS.length] : null,
      x: R.range(-7, 7),
      y: -12,
      vx: Math.sin(a) * sp,
      vy: -Math.cos(a) * sp,
      t0: T_OPEN + 0.03 + R.range(0, 0.2),
      up: false,
      rest: false,
      r: gem ? 2.6 : 3,
      ax: R.range(-0.6, 0.6),
      spin: R.range(0, TAU),
      vs: R.sign() * R.range(14, 24),
      settle: 0,
      ph: R.next(),
      pop: 0,
      gone: false
    });
  }
  [...loot].sort((a, b) => Math.abs(b.vx) - Math.abs(a.vx)).forEach((it, k) => it.pop = T_COLLECT + k * 0.04 + R.range(0, 0.02));
  let t = 0, opened = false, poofed = false;
  const shake = () => {
    let dx = 0, hop = 0, lid = 0;
    for (const [t0, s] of RATTLES) {
      const u = t - t0;
      if (u < 0 || u > 0.18) continue;
      const e = 1 - u / 0.18;
      dx += Math.sin(u * 90) * 1.6 * s * e;
      if (u < 0.06 && s > 0.5) hop = 1;
      lid = Math.max(lid, Math.max(0, Math.sin(u * 38)) * 0.13 * s * e);
    }
    if (t >= T_OPEN && t < T_OPEN + 0.08) hop = 1;
    const strain = smooth(T_OPEN - 0.14, T_OPEN, t);
    if (t < T_OPEN) lid = Math.max(lid, 0.07 * strain), dx += strain > 0.2 ? (Math.floor(t * 60) % 2 ? 1 : -1) * 0.6 : 0;
    return { dx: Math.round(dx), hop, lid };
  };
  const lidAngle = (lid) => {
    if (t < T_OPEN) return lid;
    const u = t - T_OPEN, w = 30, z = 0.55, wd = w * Math.sqrt(1 - z * z);
    return 1.98 * (1 - Math.exp(-z * w * u) * (Math.cos(wd * u) + z * w / wd * Math.sin(wd * u)));
  };
  const inner = () => {
    if (t < T_OPEN) {
      let k = 0.1 + 0.45 * smooth(0, T_OPEN, t) + 0.5 * smooth(T_OPEN - 0.14, T_OPEN, t);
      for (const [t0, s] of RATTLES) if (t > t0) k += 0.45 * s * Math.exp(-(t - t0) * 9);
      return k;
    }
    return (0.62 + 0.3 * Math.exp(-(t - T_OPEN) * 5)) * (1 - smooth(T_COLLECT - 0.3, T_POOF, t)) + 0.05 * Math.sin(t * 9);
  };
  const rayK = (r) => {
    const u = t - T_OPEN - r.d;
    if (u < 0) return 0;
    return ease.outCubic(clamp(u / 0.1)) * (1 - smooth(1, 2.1, u)) * (0.72 + 0.28 * Math.sin(t * r.f + r.ph));
  };
  return {
    update(dt) {
      t += dt;
      const g = inner();
      for (const [t0, s] of RATTLES)
        if (s > 0.5 && t - dt < t0 + 0.05 && t >= t0 + 0.05)
          for (let i = 0; i < 4; i++) {
            const sd = i % 2 ? 1 : -1;
            ps.spawn(P.DUST, sd * R.range(9, 13), -1, sd * R.range(20, 50), -R.range(2, 8), R.range(0.3, 0.5), DUST3, R.range(1.2, 2.2) * s);
          }
      if (t < T_OPEN && R.chance(g * 0.08)) {
        const x = R.range(-11, 11);
        ps.spawn(P.STAR, x, -10, x * 1.5, -R.range(8, 30), R.range(0.3, 0.6), R.chance(0.5) ? C[6] : C[5], R.range(0.4, 1.2));
      }
      if (!opened && t >= T_OPEN) {
        opened = true;
        lights.add(0, -18, 64, C[5], 0.45, 0.7);
        lights.add(0, -16, 22, WHITE, 0.35, 0.1);
        for (let i = 0; i < 7; i++) {
          const a = -Math.PI / 2 + R.range(-1.1, 1.1), sp = R.range(120, 260);
          ps.spawn(P.SPARK, R.range(-8, 8), -13, Math.cos(a) * sp, Math.sin(a) * sp, R.range(0.12, 0.26));
        }
        for (let i = 0; i < 8; i++) {
          const s = R.sign();
          ps.spawn(P.DUST, s * R.range(10, 14), -1, s * R.range(30, 80), -R.range(2, 10), R.range(0.4, 0.7), DUST3, R.range(1.6, 3));
        }
      }
      if (t > T_OPEN && t < T_COLLECT) {
        if (R.chance(0.22)) ps.spawn(P.EMBER, R.range(-9, 9), -13, R.range(-12, 12), -R.range(25, 60), R.range(0.8, 1.5), C[5], R.range(0.8, 1.6));
        if (R.chance(0.12)) {
          const a = R.range(-1, 1), d = R.range(10, 40);
          ps.spawn(P.STAR, Math.sin(a) * d, -12 - Math.cos(a) * d, 0, -R.range(4, 12), R.range(0.3, 0.7), R.chance(0.5) ? WHITE : C[6], R.range(0.5, 2));
        }
      }
      for (const it of loot) {
        if (it.gone || t < it.t0) continue;
        it.up = true;
        if (t >= it.pop + 0.13) {
          it.gone = true;
          const y = it.y - 6;
          if (it.gem) rings.push({ x: it.x, y, t0: t });
          lights.add(it.x, y, 18, it.gem ? it.G[4] : C[5], 0.65, 0.25);
          for (let i = 0; i < 4; i++) {
            const a = R.range(0, TAU), sp = R.range(25, 55);
            ps.spawn(P.STAR, it.x, y, Math.cos(a) * sp - it.x * 0.25, Math.sin(a) * sp - 20, R.range(0.3, 0.55), i ? it.gem ? it.G[5] : C[6] : WHITE, R.range(0.6, 1.5));
          }
          continue;
        }
        if (it.rest) {
          it.settle += dt;
          it.vx -= it.vx * 9 * dt;
          it.x = clamp(it.x + it.vx * dt, -74, 74);
          continue;
        }
        it.vy += 950 * dt;
        it.x += it.vx * dt;
        if (Math.abs(it.x) > 74) it.x = Math.sign(it.x) * 74, it.vx *= -0.3;
        it.y += it.vy * dt;
        it.spin += it.vs * dt;
        const bottom = it.y + it.r;
        if (bottom >= -0.5 && it.vy > 0) {
          it.y = -0.5 - it.r;
          if (it.vy > 110) {
            ps.spawn(P.DUST, it.x, -1, R.range(-20, 20), -R.range(4, 12), R.range(0.25, 0.45), DUST3, R.range(1, 1.8));
            if (it.vy > 220) {
              for (let i = 0; i < 2; i++) ps.spawn(P.SPARK, it.x, -1, R.range(-90, 90), -R.range(60, 140), R.range(0.1, 0.22));
              lights.add(it.x, -2, 9, C[5], 0.5, 0.12);
            }
            it.vy = -it.vy * 0.42;
            it.vx *= 0.5;
            it.vs *= 0.55;
          } else {
            it.rest = true;
            it.vy = 0;
          }
        }
      }
      for (let i = rings.length - 1; i >= 0; i--) if (t - rings[i].t0 > 0.3) rings.splice(i, 1);
      if (!poofed && t >= T_POOF) {
        poofed = true;
        lights.add(0, -12, 40, C[5], 0.5, 0.6);
        L3.begin(-20, -32);
        paintChest(C, W3, lidAngle(0), 0.3);
        L3.outline(W3[0]);
        const f = L3.f;
        let top = 0;
        f.color.forEach((c, i) => c && (top = Math.min(top, Math.floor(i / f.w) + f.oy)));
        f.color.forEach((c, i) => {
          if (!c) return;
          const x = i % f.w + f.ox, y = Math.floor(i / f.w) + f.oy;
          bits.push({ x, y, c, td: T_POOF + (y - top) / -top * 0.32 + rand(x, y, 21) * 0.05, mote: c !== W3[0] && rand(x, y, 23) < 0.14 });
        });
      }
      for (const b of bits)
        if (!b.done && t >= b.td) {
          b.done = true;
          if (b.mote) dust.spawn(P.EMBER, b.x + 0.5, b.y + 0.5, R.range(-28, 28), -R.range(14, 50), R.range(0.4, 0.8), C[5], R.range(0.5, 1.1));
        }
      ps.update(dt);
      dust.update(dt);
      lights.update(dt);
    },
    drawBack(p) {
      if (t < T_POOF + 0.2) blobShadow(p, 0, 15, 1 - smooth(T_POOF, T_POOF + 0.2, t));
      ps.draw(p, "back");
    },
    draw(p) {
      const g = inner(), sh = shake(), th = lidAngle(sh.lid);
      const open = t >= T_OPEN ? 1 : 0;
      pool(p, 0, 0, 30 + 10 * g, 4, C[4], (0.1 + 0.18 * open) * g);
      p.glow(0, -16, 24 + 8 * g, C[4], (0.1 + 0.2 * open) * g);
      if (t < T_POOF) {
        L3.begin(-20, -32);
        paintChest(C, W3, th, Math.min(1.2, g));
        L3.outline(W3[0]);
        L3.draw(p, sh.dx, -sh.hop);
      } else for (const b of bits) if (!b.done) p.px(b.x, b.y, b.td - t < 0.04 ? b.c === W3[0] ? C[3] : C[6] : b.c);
      if (t < T_OPEN) {
        p.glowLine(-11, -9.5 - sh.hop, 11, -9.5 - sh.hop, 5, C[5], 0.22 * g);
        if (g > 0.35 && sh.lid < 0.015) p.line(-10 + sh.dx, -10 - sh.hop, 9 + sh.dx, -10 - sh.hop, (u) => Math.abs(u - 0.5) < 0.2 ? WHITE : C[6], (u) => (g - 0.35) * 2.2 * (1 - Math.abs(u - 0.5) * 0.9));
        p.glow(sh.dx, -7 - sh.hop, 6, C[6], 0.35 * g);
        if (sh.lid > 0.015)
          for (let i = 0; i < 8; i++) {
            const x = -10.5 + i * 3 + sh.dx + (rand(i, 3) - 0.5) * 1.5, a = -Math.PI / 2 + x / 11 * 1.25, l = (7 + rand(i, Math.floor(t * 30), 1) * 12) * Math.min(1, sh.lid / 0.05);
            const y0 = -10 - sh.hop;
            p.line(x, y0, x + Math.cos(a) * l, y0 + Math.sin(a) * l, (u) => u < 0.25 ? WHITE : u < 0.6 ? C[6] : C[5], (u) => 1.15 - u);
            p.glowLine(x, y0, x + Math.cos(a) * l * 0.7, y0 + Math.sin(a) * l * 0.7, 3, C[5], 0.25);
          }
      }
      for (const r of rays2) {
        const k = rayK(r);
        if (k <= 0.01) continue;
        const ox = Math.sin(r.a) * 7, oy = -12, dx = Math.sin(r.a), dy = -Math.cos(r.a), len2 = r.len * (0.88 + 0.12 * Math.sin(t * r.f * 0.7 + r.ph)), tw = Math.tan(r.w);
        const x1 = ox + dx * len2, y1 = oy + dy * len2;
        p.shade(Math.min(ox, x1) - 8, Math.min(oy, y1) - 8, Math.max(ox, x1) + 8, Math.max(oy, y1) + 8, (x, y, out) => {
          const rx = x - ox, ry = y - oy, d = rx * dx + ry * dy;
          if (d < 0 || d > len2) return;
          const q = Math.abs(rx * dy - ry * dx), hw = 0.6 + d * tw, f = q < hw ? 1 - 0.35 * (q / hw) : 0.65 * (1 - (q - hw) / 1.6);
          if (f <= 0) return;
          out.l = q < hw * 0.45 ? C[6] : C[5];
          out.k = k * 0.55 * f * Math.pow(1 - d / len2, 1.4) * smooth(5, 14, d);
        });
      }
      if (t >= T_OPEN && t < T_OPEN + 0.2) {
        const a = (t - T_OPEN) / 0.2;
        flare(p, 0, -14, 22 * Math.pow(1 - a, 1.4), 1 - a, C);
      }
      for (const it of loot) {
        if (!it.up || it.gone) continue;
        const pu = t - it.pop, lift = pu > 0 ? 6 * ease.outCubic(clamp(pu / 0.1)) : 0, wh = pu > 0.095;
        let y = it.y - lift, ax = it.ax, spin = it.spin;
        let flat = false;
        if (it.rest && !it.gem) {
          const w = Math.exp(-it.settle * 8) * Math.abs(Math.cos(it.settle * 22));
          ax = 0;
          spin = Math.acos(clamp(0.5 + 0.5 * w, 0, 1));
          flat = w < 0.12;
          y = flat ? -1.5 - lift : -it.r * Math.cos(spin) - lift;
        }
        if (it.y > -10) blobShadow(p, it.x, 3, 0.7 * (1 - clamp(-it.y / 30)));
        if (it.gem) gemlet(IL, p, it.x, y, it.r, it.rest ? 0.4 * Math.sign(it.vs) : it.spin, it.G, wh);
        else coin(IL, p, flat ? Math.round(it.x) + 0.5 : it.x, y, it.r, ax, flat ? Math.acos(0.5) : spin, C, wh, 1, !flat);
        p.glow(it.x, y, 9, it.gem ? it.G[4] : C[5], it.rest ? 0.26 : 0.18);
        p.glow(it.x, y, 3, WHITE, 0.12);
        if (it.rest && t < it.pop) {
          const u = (t * 0.9 + it.ph) % 1;
          if (u < 0.16) glint(p, it.x - 1, y - 1.5, 2.6 * Math.sin(u / 0.16 * Math.PI), it.gem ? it.G[5] : C[6], 0.5);
        }
      }
      for (const r of rings) {
        const k = (t - r.t0) / 0.3, e = ease.outCubic(k);
        p.ring(r.x, r.y, 2 + 5 * e, 1, k < 0.3 ? WHITE : C[6], 1.15 - k);
        p.glow(r.x, r.y, 12, C[5], 0.45 * (1 - k));
        if (k < 0.5) glint(p, r.x, r.y, 3.4 * (1 - k / 0.5), C[6], 0.55);
      }
      ps.draw(p, "front");
      dust.draw(p);
      lights.draw(p);
    }
  };
}

// vendor/pixelfx/src/fx/pickups/loot-beam.js
var loot_beam_exports = {};
__export(loot_beam_exports, {
  draw: () => draw16,
  drawBack: () => drawBack12,
  meta: () => meta49
});
var meta49 = {
  name: "Loot beam",
  desc: "A dropped sword in a tall pillar of rarity light: a white core thinning to the sky, rings pulsing across the floor, motes streaming up, a glint racing up the shaft.",
  tags: ["pickup", "loot", "beam", "rarity", "drop", "item", "loop"],
  size: [96, 176],
  origin: [48, 162],
  duration: 2.4,
  loop: true,
  fps: 30,
  bg: "ground",
  options: {
    palette: ["#140a24", "#2c1250", "#4b1d86", "#7330c0", "#a050f0", "#c890ff", "#ecd4ff", "#ffffff"],
    seed: 4
  }
};
var H3 = 150;
var RINGS = [0.08, 0.58];
var STEEL2 = ["#151726", "#2c3149", "#4f5775", "#8a93b3", "#d6dcef", "#ffffff"].map(hex);
var GOLD2 = ["#3a2008", "#7a4a10", "#b8801c", "#e8b432", "#ffe27a", "#fff6cc"].map(hex);
var LEATHER = ["#1e0f0e", "#3e2016", "#633620"].map(hex);
var INK8 = hex("#0d0b14");
var L4 = new Layer(40, 24);
var since3 = (ph, k) => ((ph - RINGS[k]) % 1 + 1) % 1;
var OX2 = 4;
var axis = (x) => Math.floor(-4 + (x + 4) / 7 + 0.5);
function sword(p, C, ph) {
  const edgeLit = (x) => Math.abs(x + OX2 - 0.5) < 6 ? C[6] : mix(STEEL2[4], C[6], 0.45);
  L4.begin(-16, -12);
  L4.set = /* @__PURE__ */ ((set) => (x, y, c) => set.call(L4, x + OX2, y, c))(Object.getPrototypeOf(L4).set);
  for (let x = -11; x <= 10; x++) {
    const a = axis(x);
    if (x <= -9) {
      const m = x + 10;
      if (m === 0) L4.set(x, a - 1, C[6]), L4.set(x, a, WHITE), L4.set(x, a + 1, C[4]);
      else L4.set(x, a, m < 0 ? C[5] : C[3]);
    } else if (x <= -5) {
      L4.set(x, a, LEATHER[x % 2 ? 2 : 1]);
      L4.set(x, a + 1, LEATHER[x % 2 ? 1 : 0]);
    } else if (x <= -3) {
      for (let y = a - 3; y <= a + 3; y++) {
        const end = y === a - 3 || y === a + 3;
        L4.set(x, y, y === a ? x === -4 ? C[6] : C[4] : x === -4 ? end ? GOLD2[3] : mix(GOLD2[4], C[6], 0.3) : end ? GOLD2[0] : GOLD2[1]);
      }
    } else {
      const tip = x - 8;
      if (tip < 1) L4.set(x, a - 1, edgeLit(x));
      if (tip < 2) L4.set(x, a, tip === 1 ? edgeLit(x) : mix(STEEL2[3], C[4], 0.2));
      L4.set(x, a + 1, tip === 2 ? STEEL2[2] : STEEL2[0]);
    }
  }
  delete L4.set;
  L4.outline(INK8).draw(p);
  const g = (ph - 0.72) / 0.16;
  if (g > 0 && g < 1) {
    const x = -1 + 9 * ease.inOutSine(g);
    glint(p, x + OX2, axis(Math.round(x)) - 1, 2.6 * Math.sin(g * Math.PI), WHITE, 0.5);
  }
}
function drawBack12(p, t, o) {
  const C = fit(o.palette, 8), T = meta49.duration, ph = t / T;
  pool(p, 0.5, 0, 34, 5, C[4], 0.14);
  p.shade(-30, -0.5, 31, 6, (x, y, out) => {
    const dx = (x - 0.5) / 30, dy = y / 6, d = dx * dx + dy * dy;
    if (d >= 1) return;
    out.l = C[5];
    out.k = 0.4 * (1 - Math.sqrt(d)) ** 2;
  });
  for (let x = -16; x <= 16; x++) {
    const q = Math.abs(x) / 16.5, a = 1.35 - q * 1.25;
    p.dot(x, 0, q < 0.3 ? WHITE : q < 0.6 ? C[6] : C[5], a);
    if (q < 0.75) p.dot(x, 1, q < 0.3 ? C[6] : q < 0.55 ? C[5] : C[4], a * 0.8);
    if (q < 0.4) p.dot(x, 2, C[4], a * 0.5);
  }
  for (let k = 0; k < RINGS.length; k++) ring2(p, C, since3(ph, k) * T, true);
  column(p, C, t, T);
}
function draw16(p, t, o) {
  const C = fit(o.palette, 8), T = meta49.duration, ph = t / T;
  blobShadow(p, OX2 - 0.5, 12.5, 0.95);
  sword(p, C, ph);
  for (let k = 0; k < RINGS.length; k++) ring2(p, C, since3(ph, k) * T, false);
  motes(p, C, t, T, o.seed);
}
function ring2(p, C, a, back) {
  const L1 = 1.1, k = a / L1;
  if (k >= 1) return;
  const r = 3 + 24 * ease.outCubic(k), th = Math.max(1, 3.2 * (1 - k));
  band(p, 0.5, 0, r, 0.2, th, Math.min(1, 1.25 * (1 - k)), [C[2], C[4], C[5], C[6]], (g) => Math.sin(g) < 0 === back, k < 0.12);
  if (!back) for (const s of [-1, 1]) p.glow(0.5 + s * r, -1, 8, C[5], 0.35 * (1 - k));
}
function column(p, C, t, T) {
  const ph = t / T;
  let beat4 = 0;
  for (let k = 0; k < RINGS.length; k++) {
    const s = since3(ph, k) * T;
    beat4 = Math.max(beat4, Math.exp(-s * 7) * (s < 0.5 ? 1 : 0), Math.exp(-((T - s) * 30)));
  }
  const gq = (ph - 0.22) / 0.42, gh = gq > 0 && gq < 1 ? 4 + (H3 - 4) * ease.inQuad(gq) : -100;
  const shimmer = Math.floor(ph * 24);
  for (let y = -1; y >= -H3; y--) {
    const h = -y - 0.5, u = h / H3, fade = 1 - smooth(0.25, 1, u);
    const w = (4.2 * (1 - 0.45 * u) + 3.2 * Math.exp(-h / 7)) * (1 + 0.2 * beat4);
    const seg2 = Math.floor(h / 3 + rand(Math.floor(h / 9), 5) * 2), flick2 = Math.floor(ph * 12);
    if (u > 0.66 && rand(seg2, flick2, 7) > 1.75 - u * 1.65) continue;
    const thread = u > 0.58 && rand(seg2, flick2, 9) < (u - 0.58) * 3;
    const climb = ((h / 30 - ph * 3) % 1 + 1) % 1 < 0.1 ? 1 : 0, trail = gh - h > 0 && gh - h < 18 ? 1 - (gh - h) / 18 : 0;
    const X = thread ? 0 : Math.ceil(w * 1.6);
    for (let x = -X; x <= X; x++) {
      const q = Math.abs(x) / w;
      const cw = 0.2 + 0.18 * (1 - smooth(0, 0.5, u));
      let lvl = q < cw ? 0 : q < 0.47 ? 1 : q < 0.72 ? 2 : q < 1 ? 3 : 4;
      for (let s = 0; s < 3; s++) {
        const sx = (s - 1) * w * 0.55 + Math.sin(h * 0.09 + ph * TAU * (s + 1) + s * 2) * 0.9;
        if (Math.abs(x - sx) < 0.5) lvl = Math.max(0, lvl - 1);
      }
      if (rand(y, shimmer, 3) < 0.05 && lvl > 0) lvl--;
      if (q < 0.72) lvl = Math.max(0, lvl - climb - (trail > 0.3 ? 1 : 0));
      const a = lvl <= 2 ? 1 : (1.55 - q) / 0.75 * fade * 1.2;
      if (a <= 0) continue;
      p.dot(x, y, thread ? u > 0.85 ? C[6] : WHITE : lvl === 0 ? u > 0.8 ? C[6] : WHITE : C[7 - lvl], a);
    }
    const near2 = smooth(8, 20, h);
    if ((y & 3) === 0) p.glow(0.5, y, w * 2.6 + 6, C[5], 0.36 * near2 * (0.3 + 0.7 * fade) * (1 + 0.4 * beat4));
    if ((y & 15) === 0) p.glow(0.5, y, 34, C[4], 0.2 * near2 * (0.25 + 0.75 * fade));
  }
  if (gh > 0) {
    glint(p, 0, -gh, 3.5 * (1 - gq * 0.5), C[6], 0.6);
    p.glow(0.5, -gh, 14, C[5], 0.45);
  }
  flare(p, 0.5, -5, 8 + 3 * beat4 + Math.sin(ph * TAU * 4) * 0.8, 0.6 + 0.4 * beat4, C);
  p.glow(0.5, -16, 16, C[4], 0.12 + 0.25 * beat4);
}
function motes(p, C, t, T, seed2) {
  cycle(t, T, 30, seed2, (g) => g.range(1, 2.2), (age, life, r) => {
    const inner = r.chance(0.3), side = r.sign(), x0 = inner ? r.range(-3, 3) : side * r.range(4, 15), vy = r.range(22, 52) * (inner ? 1.5 : 1);
    const x = x0 + Math.sin(age * r.range(1.5, 3.5) + r.range(0, TAU)) * 1.6, y = -r.range(1, 10) - vy * age;
    const k = Math.min(1, age / 0.25, (life - age) / 0.5);
    if (k <= 0 || y < -H3) return;
    if (r.chance(0.22)) {
      const tw = 0.5 + 0.5 * Math.sin(age * r.range(9, 14) + r.range(0, TAU));
      if (tw * k > 0.3) glint(p, x, y, tw > 0.75 ? 2 : 1, C[6], 0.4 * k);
      return;
    }
    p.dot(x, y, inner ? WHITE : C[6], k * 1.5);
    p.dot(x, y + 1, inner ? C[6] : C[4], k);
    p.dot(x, y + 2, C[3], k * 0.6);
    p.glow(x + 0.5, y + 0.5, 3.5, C[5], 0.35 * k);
  });
}

// vendor/pixelfx/src/fx/ui/level-up.js
var level_up_exports = {};
__export(level_up_exports, {
  act: () => act17,
  create: () => create34,
  meta: () => meta50
});
var meta50 = {
  name: "Level up",
  desc: "Gold gathers at the feet and bursts up as a pillar of light round the hero; rings climb it, LEVEL UP! drops in letter by letter, a shine sweeps it, sparkles twinkle.",
  tags: ["ui", "level", "reward", "text", "light", "one-shot"],
  size: [176, 138],
  origin: [88, 114],
  duration: 3.2,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  options: { palette: ["#2a1405", "#5c3008", "#9a5a0e", "#d48e18", "#f5b92c", "#ffde5e", "#fff4bc", "#ffffff"], text: "LEVEL UP!", seed: 5 }
};
var COIL = { turn: 0.9, crouch: 7, lean: 2, fx: -6, fy: -13, bx: 7, by: -13, ffx: -5, fbx: 6 };
var LEAP = { turn: 1.1, y: -16, crouch: -1, fx: -6, fy: -45, bx: 7, by: -44, ffx: -2, ffy: -8, fbx: 5, fby: -3, toeB: true };
var PUMP = { turn: 0.9, crouch: 0, fx: -6, fy: -45, bx: 9, by: -15, ffx: -3, fbx: 4 };
var act17 = {
  onBody: true,
  follow: 0,
  poses: [
    [-0.3, READY],
    [0.28, COIL],
    [0.3, LEAP, "snap"],
    [0.46, { ...LEAP, y: -19 }],
    [0.72, { ...LEAP, y: 0, ffy: -4, fby: -4 }, "in"],
    [0.74, { ...COIL, crouch: 5 }, "snap"],
    [0.95, PUMP, "out"],
    [1.2, { ...PUMP, crouch: 1, fy: -43 }],
    [1.45, PUMP],
    [2.3, { ...PUMP, fy: -41 }],
    [2.8, READY],
    [3.2, READY]
  ],
  hits: [{ t: 0.28, stop: 0.05, shake: 0.14, amp: 2 }],
  dust: [{ t: 0.3, x: 0, n: 7 }, { t: 0.74, x: 0, n: 6 }]
};
var REL2 = 0.28;
var RET = 1.02;
var GONE3 = 1.34;
var TOP4 = 100;
var TY2 = -68;
var DROP = 0.5;
var STAG = 0.05;
var LANDED2 = 1.06;
var SHINE = 1.24;
var EXIT = 2.3;
var STRANDS = Array.from({ length: 9 }, (_, i) => ({ x: (i / 8 - 0.5) * 1.5 + (rand(i, 1) - 0.5) * 0.16, sp: 170 + rand(i, 2) * 170, per: 10 + rand(i, 3) * 16, duty: 0.3 + rand(i, 4) * 0.35, ph: rand(i, 5), lvl: rand(i, 6) < 0.35 ? 1 : 2, end: 0.5 + rand(i, 7) * 0.42 }));
var widthAt = (t) => t < REL2 ? 0 : 12 * (1 + 0.4 * Math.exp(-(t - REL2) * 10)) * (1 - 0.82 * smooth(RET - 0.12, RET + 0.16, t));
function column2(p, C, t) {
  const a = t - REL2;
  if (a < 0 || t > GONE3) return;
  const top = -TOP4 * ease.outExpo(clamp(a / 0.12)), bot = -TOP4 * ease.inCubic(seg(t, RET, GONE3)), W3 = widthAt(t), k = 1 - smooth(RET, GONE3, t);
  p.glowLine(0, top, 0, Math.min(bot, -34), W3 * 1.6 + 6, C[5], 0.2 * k + 0.06);
  p.glowLine(0, top, 0, Math.min(bot, -40), 5, WHITE, 0.18 * k);
  if (a < 0.04) {
    for (let y = Math.floor(top); y < bot; y++) {
      const wr = W3 * 0.55 * (1 - 0.3 * (-y / TOP4));
      for (let x = Math.floor(-wr); x <= Math.ceil(wr); x++) p.dot(x, y, Math.abs(x + 0.5) < wr - 1.5 ? WHITE : C[6], clamp((y + TOP4) / 20) * 1.5);
    }
    return;
  }
  for (let y = Math.ceil(top); y < Math.ceil(bot); y++) {
    const h = -y / TOP4, fade = clamp((y + TOP4) / 16) * (t < RET ? 1 : clamp((bot - y) / 10)), head3 = y - top < 3 && a < 0.16;
    const wr = W3 * (1 - 0.3 * h) + 0.9 * noise2(y * 0.2, t * 12, 3);
    for (const s of [-1, 1]) {
      const run = fract(y * 0.06 + t * 3.4 + (s > 0 ? 0.5 : 0)) < 0.78, xw = s * wr;
      p.dot(xw, y, head3 ? WHITE : run ? C[6] : C[5], fade * 1.4);
      p.dot(xw + s, y, C[4], fade * (run ? 0.5 : 0.25));
      if (run) p.dot(xw - s, y, C[5], fade * 1.2);
    }
    p.dot(0, y, WHITE, fade * 1.6);
    p.dot(-1, y, noise2(y * 0.3, t * 14, 5) > -0.2 ? WHITE : C[6], fade * 1.3);
    if (noise2(y * 0.25, t * 9, 8) > 0.25) p.dot(1, y, C[6], fade * 1.2);
    for (const S of STRANDS) {
      if (h > S.end) continue;
      const ph = fract((y + t * S.sp) / S.per + S.ph);
      if (ph > S.duty) continue;
      const u = ph / S.duty;
      p.px(S.x * wr, y, head3 || u < 0.2 ? WHITE : u < 0.65 ? C[7 - S.lvl] : C[6 - S.lvl]);
    }
  }
}
function plate(p, C, t, k) {
  if (k <= 0.02) return;
  const rx = 9 + 9 * k + Math.sin(t * 9), ry = 2.2;
  p.shade(-rx, -ry, rx, ry, (x, y, o) => {
    const dx = x / rx, dy = y / ry, d = Math.sqrt(dx * dx + dy * dy);
    if (d > 1) return;
    const u = d / Math.max(0.05, k);
    o.c = u < 0.3 ? WHITE : u < 0.55 ? C[6] : u < 0.8 ? C[5] : C[4];
    o.a = d < 0.6 * k ? 1 : k * (1 - d) * 2.2;
  });
  p.glow(0, -1, rx * 2.2, C[4], 0.35 * k);
}
function rays(p, C, t, k, cx, cy) {
  if (k <= 0.02) return;
  for (let i = 0; i < 20; i++) {
    const an = i / 20 * TAU + 0.08, ca = Math.cos(an), sa = Math.sin(an), long = i % 2 === 0;
    if (Math.abs(sa) < 0.4) continue;
    const r0 = 1 / Math.sqrt((ca / 52) ** 2 + (sa / 12) ** 2) + 2 * k, len2 = (long ? 15 + 7 * rand(i, 9) : 7 + 4 * rand(i, 8)) * k;
    if (len2 < 1) continue;
    const sh = 0.75 + 0.25 * Math.sin(t * 7 + i * 2.1), x0 = cx + ca * r0, y0 = cy + sa * r0;
    p.line(x0, y0, x0 + ca * len2, y0 + sa * len2, (u) => u < 0.3 ? C[7] : u < 0.6 ? C[6] : C[5], (u) => sh * (u < 0.55 ? 1.3 : 1.3 * (1 - u) / 0.45));
  }
}
function create34(o) {
  const C = fit(o.palette, 8), R = new Rng(o.seed), A2 = o.actor, SHADOW3 = scale(C[0], 0.5);
  const ps = new Particles({ rng: R, ground: () => 0, sparks: [C[7], C[6], C[5], C[3]] }), lights = new Lights();
  const spawn = (k, x, y, vx, vy, life, ...rest) => ps.spawn(k, x, y, vx, vy, Math.min(life, meta50.duration - 0.05 - t), ...rest);
  const word = spell(o.text), BASE2 = TY2 + 14, X0 = -word.w;
  const lets = word.letters.filter((L5) => L5.g).map((L5, i) => ({ g: L5.g, w: L5.w, cx: X0 + (L5.x + L5.w / 2) * 2, born: DROP + i * STAG, pop: EXIT + i * 0.04, off: -18, v: 60, sq: 0, flash: 0, on: false, landed: false, rest: false, burst: false }));
  const right = X0 + word.w * 2;
  const sats = Array.from({ length: 8 }, (_, i) => {
    const s = i % 2 ? 1 : -1, x = s * R.range(20, 60), y = TY2 + 7 + (Math.abs(x) < 50 ? R.sign() * R.range(11, 18) : R.range(-14, 14));
    return { x, y, t0: SHINE - 0.1 + i * 0.13 + R.range(0, 0.05), dur: R.range(0.32, 0.5), L: R.range(3, 6) };
  });
  const halos = [];
  let t = 0, released = false, nextHalo = REL2 + 0.03, gather = 0;
  const rush = [];
  const drawRush = (p, back) => {
    for (const m of rush) {
      if (m.back !== back) continue;
      const sp = Math.hypot(m.vx, m.vy), ux = m.vx / sp, uy = m.vy / sp, L5 = m.len;
      p.line(m.x - ux * L5, m.y - uy * L5, m.x - ux * L5 * 0.4, m.y - uy * L5 * 0.4, m.c);
      p.line(m.x - ux * L5 * 0.35, m.y - uy * L5 * 0.35, m.x, m.y, WHITE);
      p.glow(m.x, m.y, 4, C[5], 0.25);
    }
  };
  return {
    update(dt) {
      t += dt;
      for (gather += t < REL2 ? dt * 420 : 0; gather >= 1; gather--) {
        const kind = R.next(), sp = R.range(140, 250) * (1 + t * 2);
        let x, y, tx, ty;
        if (kind < 0.42) {
          const an = R.range(0, TAU), D9 = R.range(22, 70);
          x = Math.cos(an) * D9, y = -1 - Math.abs(Math.sin(an)) * D9 * 0.1, tx = Math.cos(an) * 3, ty = -1;
        } else if (kind < 0.84) {
          const an = R.range(0, TAU), D9 = R.range(34, 64);
          x = Math.cos(an) * D9, y = Math.min(-3, -20 + Math.sin(an) * D9 * 0.85), tx = Math.cos(an) * 11, ty = -20 + Math.sin(an) * 14;
        } else {
          if (t < REL2 * 0.4) continue;
          x = R.range(-9, 9), y = -1, tx = x * 0.7, ty = -R.range(26, 44);
        }
        const dx = tx - x, dy = ty - y, l = Math.hypot(dx, dy) || 1;
        rush.push({ x, y, vx: dx / l * sp, vy: dy / l * sp, life: Math.min(l / sp, REL2 + 0.06 - t), len: R.range(5, 9), c: R.chance(0.45) ? C[6] : C[5], back: kind > 0.84 && R.chance(0.5) });
      }
      for (let i = rush.length - 1; i >= 0; i--) {
        const m = rush[i];
        if ((m.life -= dt) <= 0) rush.splice(i, 1);
        else m.x += m.vx * dt, m.y += m.vy * dt;
      }
      if (t < REL2 && R.chance(0.12)) spawn(P.STAR, R.range(-30, 30), -R.range(0, 3), 0, -R.range(10, 30), R.range(0.3, 0.5), C[6], 0.6);
      if (!released && t >= REL2) {
        released = true;
        lights.add(0, -24, 90, C[5], 0.6, 0.7);
        lights.add(0, -8, 40, WHITE, 0.6, 0.12);
        for (let i = 0; i < 22; i++) {
          const an = i / 22 * TAU + R.range(-0.12, 0.12), sp = R.range(260, 460);
          const y0 = -18 + Math.sin(an) * 8, vy = Math.sin(an) * sp * 0.8, life = Math.min(R.range(0.1, 0.2), vy > 0 ? -y0 / vy : vy < 0 ? (y0 + 104) / -vy : 1, 78 / Math.abs(Math.cos(an) * sp));
          spawn(P.MOTE, Math.cos(an) * 6, y0, Math.cos(an) * sp, vy, life, R.chance(0.4) ? C[7] : C[6], 1, 0, an > 0.3 && an < Math.PI - 0.3 ? PF.BACK : 0);
        }
        for (let i = 0; i < 26; i++) {
          const an = -Math.PI / 2 + R.range(-1.3, 1.3), sp = R.range(120, 290);
          spawn(P.SPARK, R.range(-5, 5), -2, Math.cos(an) * sp, Math.sin(an) * sp, R.range(0.35, 0.8));
        }
        for (let i = 0; i < 16; i++)
          spawn(P.STAR, R.range(-10, 10), R.range(-36, -4), R.range(-30, 30), -R.range(15, 60), R.range(0.6, 1.3), R.pick([C[7], C[6], C[5]]), R.chance(0.35) ? R.range(1.5, 2.6) : R.range(0.4, 0.9), 0, R.chance(0.4) ? PF.BACK : 0);
      }
      const W3 = widthAt(t);
      if (t >= nextHalo && t < RET - 0.1) halos.push(t), nextHalo += 0.16;
      if (t > REL2 && t < RET + 0.1 && R.chance(0.5)) {
        const s = R.sign();
        const y = R.range(-4, -60), vy = -R.range(140, 260);
        spawn(P.MOTE, s * R.range(0.75, 1.6) * W3, y, 0, vy, Math.min(R.range(0.16, 0.32), (y + 96) / -vy), R.chance(0.5) ? C[7] : C[6], R.range(0.6, 1), 0, R.chance(0.5) ? PF.BACK : 0);
      }
      if (t > REL2 && t < 2.4 && R.chance(0.14 * (1 - seg(t, 1.6, 2.4)))) {
        spawn(P.EMBER, R.range(-20, 20), -R.range(1, 30), R.range(-15, 15), -R.range(20, 55), R.range(0.8, 1.6), C[5], R.range(1, 2), 0, R.chance(0.4) ? PF.BACK : 0);
      }
      if (A2 && t > REL2 + 0.1 && t < 2.2 && R.chance(0.09)) {
        const m = A2.mask;
        for (let n = 0; n < 12; n++) {
          const i = R.int(0, m.w - 1), j = R.int(0, m.h - 1);
          if (!m.data[j * m.w + i]) continue;
          spawn(P.STAR, A2.x + i + 0.5, A2.y + j + 0.5, R.range(-8, 8), -R.range(14, 34), R.range(0.6, 1.1), R.pick([C[7], C[6], C[5]]), R.chance(0.2) ? 1.5 : 0.6, 0, R.chance(0.5) ? PF.BACK : 0);
          break;
        }
      }
      if (t > 1 && t < 2.5 && R.chance(0.13)) {
        const up = R.chance(0.6), x = up ? R.range(-58, 58) : R.range(-20, 20), y = up ? TY2 + 7 + R.range(-16, 16) : R.range(-44, -6);
        spawn(P.STAR, x, y, R.range(-6, 6), -R.range(4, 14), R.range(0.4, 0.8), R.pick([C[7], C[6], C[6], C[5]]), R.chance(0.3) ? R.range(1.5, 2.4) : 0.6, 0, R.chance(0.3) ? PF.BACK : 0);
      }
      for (const L5 of lets) {
        if (t < L5.born) continue;
        L5.on = true;
        if (!L5.rest) {
          L5.v += 1700 * dt;
          L5.off += L5.v * dt;
          if (L5.off >= 0 && L5.v > 0) {
            L5.off = 0;
            if (L5.v > 110) {
              L5.sq = 1;
              if (!L5.landed) {
                L5.landed = true;
                L5.flash = 1;
                lights.add(L5.cx, BASE2 - 7, 18, C[5], 0.55, 0.25);
                for (const s of [-1, 1]) spawn(P.STAR, L5.cx + s * L5.w, BASE2 - R.range(0, 3), s * R.range(15, 40), -R.range(5, 25), R.range(0.25, 0.45), C[6], R.range(0.5, 1.2));
              }
              L5.v = -L5.v * 0.3;
            } else L5.v = 0, L5.rest = true;
          }
        }
        L5.sq = Math.max(0, L5.sq - dt / 0.1);
        L5.flash = Math.max(0, L5.flash - dt / 0.12);
        if (!L5.burst && t >= L5.pop + 0.06) {
          L5.burst = true;
          for (let i = 0; i < 3; i++) {
            const an = R.range(0, TAU), sp = R.range(20, 55);
            spawn(P.STAR, L5.cx + R.range(-3, 3), BASE2 - 7 + R.range(-4, 4), Math.cos(an) * sp, Math.sin(an) * sp - 15, R.range(0.3, 0.6), R.pick([C[7], C[6]]), i ? 0.6 : R.range(1.2, 2));
          }
        }
      }
      ps.update(dt);
      lights.update(dt);
    },
    drawBack(p) {
      rays(p, C, t, ease.outExpo(seg(t, LANDED2, LANDED2 + 0.2)) * (1 - ease.inQuad(seg(t, EXIT - 0.15, EXIT + 0.1))), 0, TY2 + 7);
      if (t < REL2) {
        const k = seg(t, 0.02, REL2);
        band(p, 0, 0, 4 + 52 * (1 - ease.inQuad(k)), 0.2, 1.5, k * 1.1, C, (g) => Math.sin(g) < 0);
      }
      for (const [d, r1, th] of [[0, 72, 4], [0.08, 46, 2.5]]) {
        const k = (t - REL2 - d) / 0.55;
        if (k > 0 && k < 1) band(p, 0, 0, 5 + r1 * ease.outCubic(k), 0.2, Math.max(1, th * (1 - k)), 1.15 - k, C, (g) => Math.sin(g) < 0, k < 0.15);
      }
      for (const h0 of halos) {
        const k = (t - h0) / 0.6;
        if (k > 0 && k < 1) band(p, 0, -2 - 72 * ease.outQuad(k), (widthAt(t) * 1.45 + 4) * (1 - 0.4 * k), 0.3, 1.5, (1 - k) * 1.4, C, (g) => Math.sin(g) < 0, k < 0.12);
      }
      column2(p, C, t);
      plate(p, C, t, t < REL2 ? 0.55 * seg(t, 0.05, REL2) : 1 - smooth(RET - 0.1, GONE3 + 0.2, t));
      ps.draw(p, "back");
      drawRush(p, true);
    },
    draw(p) {
      if (t < REL2) {
        const k = seg(t, 0.02, REL2);
        band(p, 0, 0, 4 + 52 * (1 - ease.inQuad(k)), 0.2, 1.5, k * 1.1, C, (g2) => Math.sin(g2) >= 0);
      }
      for (const [d, r1, th] of [[0, 72, 4], [0.08, 46, 2.5]]) {
        const k = (t - REL2 - d) / 0.55;
        if (k > 0 && k < 1) band(p, 0, 0, 5 + r1 * ease.outCubic(k), 0.2, Math.max(1, th * (1 - k)), 1.15 - k, C, (g2) => Math.sin(g2) >= 0, k < 0.15);
      }
      for (const h0 of halos) {
        const k = (t - h0) / 0.6;
        if (k > 0 && k < 1) band(p, 0, -2 - 72 * ease.outQuad(k), (widthAt(t) * 1.45 + 4) * (1 - 0.4 * k), 0.3, 1.5, (1 - k) * 1.4, C, (g2) => Math.sin(g2) >= 0, k < 0.12);
      }
      const lit = smooth(REL2 - 0.02, REL2 + 0.04, t) * (1 - smooth(RET, 2.5, t));
      tintActor(p, A2, t < REL2 ? 0 : t < REL2 + 0.06 ? 1 : Math.exp(-(t - REL2 - 0.06) / 0.07), [C[4], C[5], C[6]]);
      lightActor(p, A2, C[5], 0.1 * seg(t, 0.05, REL2) * (1 - lit) + 0.06 * lit, 0.6 * lit, t);
      haloActor(p, A2, C[5], 0.85 * lit * (1 - smooth(RET, GONE3 + 0.3, t)) + 0.3 * lit, t);
      if (t < REL2) {
        const k = seg(t, 0.05, REL2), beat4 = 1 + 0.4 * Math.exp(-((t - REL2 * 0.6) ** 2) / 1e-3);
        sparkle(p, 0, -2, (1 + 4 * k * k) * beat4, C[6], C[5], 0.3 + 0.4 * k);
      } else if (t < REL2 + 0.22) {
        const a = (t - REL2) / 0.22;
        flare(p, 0, -4, 28 * Math.pow(1 - a, 1.5), 1 - a, C);
        p.glow(0, -16, 48, WHITE, 0.3 * (1 - a));
      }
      ps.draw(p, "front");
      drawRush(p, false);
      const items = [], done = (t - LANDED2) / 0.12;
      for (const L5 of lets) {
        if (!L5.on) continue;
        let sx = 2, sy = 2, flash = L5.flash;
        if (!L5.landed && L5.v > 150) sx = 1.8, sy = 2.3;
        if (L5.sq > 0) sx = 2 * (1 + 0.22 * L5.sq), sy = 2 * (1 - 0.22 * L5.sq);
        const pu = (t - L5.pop) / 0.07, hop = seg(t, L5.pop - 0.1, L5.pop);
        if (pu >= 1) continue;
        if (hop > 0 && pu <= 0) sx = 2 * (1 - 0.1 * hop), sy = 2 * (1 + 0.15 * hop);
        if (pu > 0) sx = sy = 2 * (1 + 0.3 * pu), flash = 1;
        flash = Math.max(flash, done > 0 && done < 1 ? 1 - done : 0);
        const h = 7 * sy, w = L5.w * sx;
        items.push({ g: L5.g, x: L5.cx - w / 2, y: BASE2 + L5.off - h - 3 * ease.outQuad(hop), sx, sy, a: clamp((t - L5.born) / 0.05), flash });
      }
      const sh = seg(t, SHINE, SHINE + 0.34), shine = sh > 0 && sh < 1 ? X0 - 14 + (right - X0 + 30) * ease.inOutSine(sh) : null;
      drawWord(p, items, { fill: [C[3], C[4], C[5], C[6]], edge: WHITE, under: C[2], outline: C[0], shadow: SHADOW3, shine, shineY: TY2, glint: C[6] });
      if (shine !== null && shine > X0 && shine < right) p.glowLine(shine, TY2, shine + 8.4, BASE2, 9, C[6], 0.3);
      const hold = smooth(0.9, 1.2, t) * (1 - smooth(EXIT, EXIT + 0.4, t));
      if (hold > 0) p.glow(0, TY2 + 7, 50, C[5], 0.22 * hold + (done > 0 && done < 1 ? 0.3 * (1 - done) : 0));
      for (const L5 of lets) {
        const u = (t - L5.pop - 0.07) / 0.16;
        if (u > 0 && u < 1) sparkle(p, L5.cx, BASE2 - 7, 6 * (1 - u) * (1 - u), C[6], C[5], 0.5);
      }
      const g = (t - SHINE - 0.3) / 0.26;
      if (g > 0 && g < 1) sparkle(p, right - 2, TY2 + 1, 7 * Math.sin(g * Math.PI), C[6], C[5], 0.6);
      for (const s of sats) {
        const u = (t - s.t0) / s.dur;
        if (u > 0 && u < 1) sparkle(p, s.x, s.y, s.L * Math.pow(Math.sin(u * Math.PI), 0.7), C[6], C[5], 0.5);
      }
      lights.draw(p);
    }
  };
}

// src/render/effectsLayer.js
var EFFECT_MODULES = {
  fireball: fireball_exports,
  fireRing: fire_ring_exports,
  flamePillar: flame_pillar_exports,
  meteor: meteor_exports,
  smallExplosion: small_explosion_exports,
  swordSlash: sword_slash_exports,
  divineShield: divine_shield_exports,
  groundSlam: ground_slam_exports,
  hitSpark: hit_spark_exports,
  bluntHit: blunt_hit_exports,
  arrow: arrow_exports,
  blinkOut: blink_out_exports,
  blinkIn: blink_in_exports,
  lightningStrike: lightning_strike_exports,
  zapHit: zap_hit_exports,
  vineWhip: vine_whip_exports,
  rootSnare: root_snare_exports,
  healingBloom: healing_bloom_exports,
  tornado: tornado_exports,
  heartPickup: heart_pickup_exports,
  potion: potion_exports,
  xpOrb: xp_orb_exports,
  collectBurst: collect_burst_exports,
  poof: poof_exports,
  soulRise: soul_rise_exports,
  damageNumber: damage_number_exports,
  stunned: stunned_exports,
  shadowFlames: shadow_flames_exports,
  confetti: confetti_exports,
  haste: haste_exports,
  rage: rage_exports,
  fireTornado: fire_tornado_exports,
  sunburst: sunburst_exports,
  smite: smite_exports,
  starFall: star_fall_exports,
  quake: quake_exports,
  earthSpike: earth_spike_exports,
  daggerFlurry: dagger_flurry_exports,
  doubleSlash: double_slash_exports,
  spinSlash: spin_slash_exports,
  scytheReap: scythe_reap_exports,
  graspingHands: grasping_hands_exports,
  darkExplosion: dark_explosion_exports,
  lifeSteal: life_steal_exports,
  summonRise: summon_rise_exports,
  flyingSkull: flying_skull_exports,
  poisoned: poisoned_exports,
  chestOpen: chest_open_exports,
  lootBeam: loot_beam_exports,
  levelUp: level_up_exports
};
var CULL_MARGIN = 320;
var BAKED_EFFECTS = {
  heartPickup: { fps: 20, layer: "back" },
  potion: { fps: 20, layer: "back" },
  xpOrb: { fps: 20, layer: "back" },
  tornado: { fps: 20, layer: "front" },
  rage: { fps: 20, layer: "front" },
  haste: { fps: 20, layer: "front" },
  stunned: { fps: 20, layer: "front" },
  divineShield: { fps: 20, layer: "front" },
  shadowFlames: { fps: 15, layer: "back" },
  flyingSkull: { fps: 20, layer: "front" },
  poisoned: { fps: 20, layer: "front" },
  lootBeam: { fps: 20, layer: "back" },
  fireTornado: { fps: 20, layer: "front" },
  sunburst: { fps: 20, layer: "front" }
};
var bakedCache = /* @__PURE__ */ new Map();
function bakeLoop(module, options = {}, framesPerSecond = 20) {
  const meta51 = module.meta;
  const [width2, height2] = meta51.size, [originX, originY] = meta51.origin;
  const scratch = createFrame(width2, height2, -originX, -originY);
  const instance = createFx(module, { seed: 7, ...options, x: 0, y: 0 });
  const step = 1 / framesPerSecond;
  for (let warmed = 0; warmed < meta51.duration; warmed += step) instance.update(step);
  const frameCount = Math.max(1, Math.round(meta51.duration * framesPerSecond));
  const frames = [];
  for (let index = 0; index < frameCount; index++) {
    clearFrame(scratch);
    instance.draw(scratch, "back");
    instance.draw(scratch, "front");
    frames.push(cropFrame(scratch, originX, originY));
    instance.update(step);
  }
  return { frames, framesPerSecond };
}
function cropFrame(scratch, originX, originY) {
  let minimumX = scratch.w, minimumY = scratch.h, maximumX = -1, maximumY = -1;
  for (let y = 0; y < scratch.h; y++) for (let x = 0; x < scratch.w; x++) {
    const index = y * scratch.w + x;
    if (!scratch.color[index] && !scratch.light[index]) continue;
    if (x < minimumX) minimumX = x;
    if (x > maximumX) maximumX = x;
    if (y < minimumY) minimumY = y;
    if (y > maximumY) maximumY = y;
  }
  if (maximumX < 0) return { width: 0, height: 0, offsetX: 0, offsetY: 0, color: new Uint32Array(0), light: new Uint32Array(0) };
  const width2 = maximumX - minimumX + 1, height2 = maximumY - minimumY + 1;
  const color = new Uint32Array(width2 * height2), light = new Uint32Array(width2 * height2);
  for (let y = 0; y < height2; y++) for (let x = 0; x < width2; x++) {
    const source = (y + minimumY) * scratch.w + x + minimumX;
    color[y * width2 + x] = scratch.color[source];
    light[y * width2 + x] = scratch.light[source];
  }
  return { width: width2, height: height2, offsetX: minimumX - originX, offsetY: minimumY - originY, color, light };
}
function getBakedEffect(effectName, options = {}) {
  const key = `${effectName}|${JSON.stringify(options.palette ?? null)}`;
  if (!bakedCache.has(key)) bakedCache.set(key, bakeLoop(EFFECT_MODULES[effectName], options, BAKED_EFFECTS[effectName]?.fps ?? 20));
  return bakedCache.get(key);
}
function drawBakedEffect(frame2, baked, screenX, screenY, age, fade = 1) {
  const bakedFrame = baked.frames[Math.floor(age * baked.framesPerSecond) % baked.frames.length];
  if (!bakedFrame.width) return;
  const startX = Math.round(screenX) + bakedFrame.offsetX - frame2.ox, startY = Math.round(screenY) + bakedFrame.offsetY - frame2.oy;
  const frameColor = frame2.color, frameLight = frame2.light, frameWidth = frame2.w;
  for (let y = 0; y < bakedFrame.height; y++) {
    const targetY = startY + y;
    if (targetY < 0 || targetY >= frame2.h) continue;
    for (let x = 0; x < bakedFrame.width; x++) {
      const targetX = startX + x;
      if (targetX < 0 || targetX >= frameWidth) continue;
      if (fade < 1 && (x * 7 + y * 13) % 10 / 10 >= fade) continue;
      const source = y * bakedFrame.width + x, target = targetY * frameWidth + targetX;
      const color = bakedFrame.color[source];
      if (color && (color >>> 24 === 255 || !frameColor[target])) frameColor[target] = color;
      const light = bakedFrame.light[source];
      if (light) frameLight[target] = light;
    }
  }
}
var EffectsLayer = class {
  constructor() {
    this.effects = [];
  }
  /**
   * Cria um efeito. options: worldX, worldY, follow (lutador), height (pixels acima do chão),
   * angle, flip, stopAfter (segundos), screenFixed, e as opções próprias do efeito (palette, text...).
   */
  spawn(effectName, options = {}) {
    if (this.soundSink) this.soundSink(effectName, options);
    const module = EFFECT_MODULES[effectName];
    if (!module) throw new Error(`Efeito desconhecido: ${effectName}`);
    const { worldX = 0, worldY = 0, follow = null, height: height2 = 0, stopAfter = null, ...effectOptions } = options;
    if (BAKED_EFFECTS[effectName] && !effectOptions.angle && !effectOptions.flip) {
      const effect2 = new BakedEffectInstance(effectName, getBakedEffect(effectName, effectOptions));
      Object.assign(effect2, { worldX, worldY, follow, height: height2, stopAfter, age: 0, removed: false });
      effect2.instance = effect2;
      this.effects.push(effect2);
      return effect2;
    }
    const instance = createFx(module, { seed: Math.floor(Math.random() * 1e3), ...effectOptions });
    const effect = { name: effectName, instance, worldX, worldY, follow, height: height2, stopAfter, age: 0, removed: false };
    this.effects.push(effect);
    return effect;
  }
  stop(effect) {
    if (effect) effect.instance.stop();
  }
  update(deltaSeconds) {
    for (const effect of this.effects) {
      effect.age += deltaSeconds;
      if (effect.follow) {
        effect.worldX = effect.follow.x;
        effect.worldY = effect.follow.y;
        if (!effect.follow.alive) effect.instance.stop();
      }
      if (effect.stopAfter !== null && effect.age >= effect.stopAfter) effect.instance.stop();
      effect.instance.update(deltaSeconds);
    }
    this.effects = this.effects.filter((effect) => !effect.removed && !effect.instance.done());
  }
  draw(frame2, layer) {
    for (const effect of this.effects) {
      const screen = worldToScreen(effect.worldX, effect.worldY);
      const screenY = screen.y - effect.height;
      const margin = effect.baked ? 120 : Math.min(CULL_MARGIN, Math.max(...effect.instance.meta?.size ?? [CULL_MARGIN, CULL_MARGIN]));
      if (screen.x < frame2.ox - margin || screen.x > frame2.ox + SCREEN_WIDTH + margin || screenY < frame2.oy - margin || screenY > frame2.oy + SCREEN_HEIGHT + margin) continue;
      if (effect.baked) {
        if (layer === effect.layer) drawBakedEffect(frame2, effect.baked, screen.x, screenY, effect.age, effect.fade());
        continue;
      }
      effect.instance.options.x = Math.round(screen.x);
      effect.instance.options.y = Math.round(screenY);
      effect.instance.draw(frame2, layer);
    }
  }
};
var BakedEffectInstance = class {
  constructor(name, baked) {
    this.name = name;
    this.baked = baked;
    this.layer = BAKED_EFFECTS[name].layer;
    this.stoppedAt = null;
    this.options = {};
  }
  update() {
  }
  stop() {
    if (this.stoppedAt === null) this.stoppedAt = this.age;
  }
  fade() {
    return this.stoppedAt === null ? 1 : Math.max(0, 1 - (this.age - this.stoppedAt) / 0.3);
  }
  done() {
    return this.stoppedAt !== null && this.age - this.stoppedAt >= 0.3;
  }
};

// src/ai.js
var visionRange = (time) => Math.min(230, 120 + time * 1.6);
function worldToScreenVector(worldDeltaX, worldDeltaY) {
  return { x: worldDeltaX - worldDeltaY, y: (worldDeltaX + worldDeltaY) / 2 };
}
function memoryOf(match, fighter) {
  if (!fighter.botMemory) {
    fighter.botMemory = {
      wanderX: fighter.x,
      wanderY: fighter.y,
      nextWanderAt: 0,
      strafeSign: match.random.chance(0.5) ? 1 : -1,
      nextStrafeSwapAt: 0,
      reactionReadyAt: match.time + match.random.range(0.2, 0.6),
      aimError: 0,
      skill: match.random.range(0.55, 0.95)
    };
  }
  return fighter.botMemory;
}
function thinkBot(match, fighter, deltaSeconds) {
  const memory = memoryOf(match, fighter);
  const time = match.time;
  const zone = match.zone;
  const command = { moveScreenX: 0, moveScreenY: 0, aimWorldX: fighter.x + fighter.aimDirectionX * 50, aimWorldY: fighter.y + fighter.aimDirectionY * 50, useBasic: false, useFirst: false, useSecond: false, useSpecial: false, faceAim: false };
  if (match.state === "countdown") return command;
  let goalX = null, goalY = null;
  const distanceToZoneCenter = Math.hypot(fighter.x - zone.centerX, fighter.y - zone.centerY);
  const zoneIsThreat = distanceToZoneCenter > zone.radius - 18;
  let target = null, targetDistance = Infinity;
  const vision = visionRange(time) * match.mechanics.visionMultiplier();
  for (const other of match.aliveFighters) {
    if (other === fighter || match.areAllies(other, fighter) || other.isInvisible(time)) continue;
    const distance = Math.hypot(other.x - fighter.x, other.y - fighter.y);
    if (distance < targetDistance && distance < vision) {
      target = other;
      targetDistance = distance;
    }
  }
  const attacker = fighter.lastAttacker;
  if (attacker && attacker.alive && time - fighter.lastAttackedAt < 4 && !attacker.isInvisible(time)) {
    const distance = Math.hypot(attacker.x - fighter.x, attacker.y - fighter.y);
    if (distance < 300) {
      target = attacker;
      targetDistance = distance;
    }
  }
  const healthRatio = fighter.health / fighter.maximumHealth;
  const nearbyHeart = healthRatio < 0.5 && match.pickups.find((pickup) => pickup.kind === "heart" && Math.hypot(pickup.x - fighter.x, pickup.y - fighter.y) < 160);
  const nearbyChest = match.chests.find((chest) => !chest.opened && Math.hypot(chest.x - fighter.x, chest.y - fighter.y) < vision * 0.85);
  const partner = match.mode === "duos" ? match.aliveFighters.find((other) => match.areAllies(other, fighter)) : null;
  const partnerFar = partner && Math.hypot(partner.x - fighter.x, partner.y - fighter.y) > 110;
  const danger = match.telegraphs.find((telegraph) => telegraph.source === "map" && Math.hypot(telegraph.x - fighter.x, telegraph.y - fighter.y) < telegraph.radius + 10);
  if (danger) {
    const awayX = fighter.x - danger.x, awayY = fighter.y - danger.y, length = Math.hypot(awayX, awayY) || 1;
    goalX = fighter.x + awayX / length * 60;
    goalY = fighter.y + awayY / length * 60;
  } else if (zoneIsThreat) {
    goalX = zone.centerX;
    goalY = zone.centerY;
  } else if (nearbyHeart && (!target || targetDistance > 60)) {
    goalX = nearbyHeart.x;
    goalY = nearbyHeart.y;
  } else if (nearbyChest && (!target || targetDistance > 120)) {
    goalX = nearbyChest.x;
    goalY = nearbyChest.y;
  } else if (partnerFar && (!target || targetDistance > 140)) {
    goalX = partner.x;
    goalY = partner.y;
  } else if (target) {
    const preferred = fighter.classDefinition.preferredRange;
    const awayX = (fighter.x - target.x) / (targetDistance || 1), awayY = (fighter.y - target.y) / (targetDistance || 1);
    if (time > memory.nextStrafeSwapAt) {
      memory.strafeSign *= -1;
      memory.nextStrafeSwapAt = time + match.random.range(0.8, 2);
    }
    const strafeX = -awayY * memory.strafeSign, strafeY = awayX * memory.strafeSign;
    const rangeError = targetDistance - preferred;
    const approach = Math.max(-1, Math.min(1, rangeError / 40));
    goalX = fighter.x - awayX * approach * 40 + strafeX * 30;
    goalY = fighter.y - awayY * approach * 40 + strafeY * 30;
  } else {
    if (time > memory.nextWanderAt || Math.hypot(memory.wanderX - fighter.x, memory.wanderY - fighter.y) < 12) {
      const angle2 = match.random.range(0, Math.PI * 2), distance = match.random.range(0, zone.radius * 0.7);
      memory.wanderX = zone.centerX + Math.cos(angle2) * distance;
      memory.wanderY = zone.centerY + Math.sin(angle2) * distance;
      memory.nextWanderAt = time + match.random.range(2.5, 5);
    }
    goalX = memory.wanderX;
    goalY = memory.wanderY;
  }
  if (goalX !== null) {
    const waypoint = match.mechanics.waypoint(fighter, goalX, goalY);
    goalX = waypoint.x;
    goalY = waypoint.y;
    const deltaX = goalX - fighter.x, deltaY = goalY - fighter.y;
    if (Math.hypot(deltaX, deltaY) > 4) {
      const screenVector = worldToScreenVector(deltaX, deltaY), length = Math.hypot(screenVector.x, screenVector.y) || 1;
      command.moveScreenX = screenVector.x / length;
      command.moveScreenY = screenVector.y / length;
      if (fighter.botStuckCheck && Math.hypot(fighter.x - fighter.botStuckCheck.x, fighter.y - fighter.botStuckCheck.y) < 0.2) {
        command.moveScreenX = -screenVector.y / length * memory.strafeSign;
        command.moveScreenY = screenVector.x / length * memory.strafeSign;
      }
    }
  }
  avoidHazards(match, fighter, command);
  fighter.botStuckCheck = { x: fighter.x, y: fighter.y };
  if (!target || time < memory.reactionReadyAt) return command;
  if (match.random.chance(deltaSeconds * 2)) memory.aimError = match.random.range(-0.25, 0.25) * (1.2 - memory.skill);
  const angle = Math.atan2(target.y - fighter.y, target.x - fighter.x) + memory.aimError;
  command.aimWorldX = fighter.x + Math.cos(angle) * targetDistance;
  command.aimWorldY = fighter.y + Math.sin(angle) * targetDistance;
  command.faceAim = true;
  const abilityWanted = (ability) => {
    if (fighter.cooldownReadyAt[ability.slot] > time) return false;
    if (targetDistance > ability.botRange) return false;
    if (ability.botMinimumRange && targetDistance < ability.botMinimumRange) return false;
    if (ability.botWhenHurt && healthRatio > ability.botWhenHurt) return false;
    return true;
  };
  const abilities = fighter.classDefinition.abilities;
  const special = abilities.find((ability) => ability.slot === "special");
  const first = abilities.find((ability) => ability.slot === "first");
  const second = abilities.find((ability) => ability.slot === "second");
  const basic = abilities.find((ability) => ability.slot === "basic");
  const ultimate = abilities.find((ability) => ability.slot === "ultimate");
  if (ultimate && fighter.ultimateReady && targetDistance < ultimate.botRange && match.random.chance(deltaSeconds * 1.5 * memory.skill)) command.useUltimate = true;
  else if (abilityWanted(special) && match.random.chance(deltaSeconds * 1.2 * memory.skill)) command.useSpecial = true;
  else if (abilityWanted(first) && match.random.chance(deltaSeconds * 1.5 * memory.skill)) command.useFirst = true;
  else if (abilityWanted(second) && match.random.chance(deltaSeconds * 1.5 * memory.skill)) command.useSecond = true;
  else if (abilityWanted(basic) && match.random.chance(deltaSeconds * 5 * memory.skill)) command.useBasic = true;
  if (command.useBasic || command.useFirst || command.useSecond || command.useSpecial || command.useUltimate) {
    memory.reactionReadyAt = time + match.random.range(0.05, 0.3) * (1.4 - memory.skill);
    fighter.facingScreenAngle = worldDirectionToScreenAngle(Math.cos(angle), Math.sin(angle));
  }
  return command;
}
function avoidHazards(match, fighter, command) {
  if (Math.hypot(command.moveScreenX, command.moveScreenY) < 0.1) return;
  const mechanics = match.mechanics;
  const standingInHazard = mechanics.isHazard(fighter.x, fighter.y);
  const lookAhead = standingInHazard ? 26 : 18;
  const isSafe = (screenX, screenY) => {
    const direction = screenVectorToWorldDirection(screenX, screenY);
    return !mechanics.isHazard(fighter.x + direction.x * lookAhead, fighter.y + direction.y * lookAhead);
  };
  if (isSafe(command.moveScreenX, command.moveScreenY)) return;
  const baseAngle = Math.atan2(command.moveScreenY, command.moveScreenX);
  for (const turn2 of [0.6, -0.6, 1.2, -1.2, 1.8, -1.8, 2.5, -2.5, Math.PI]) {
    const screenX = Math.cos(baseAngle + turn2), screenY = Math.sin(baseAngle + turn2);
    if (isSafe(screenX, screenY)) {
      command.moveScreenX = screenX;
      command.moveScreenY = screenY;
      return;
    }
  }
}

// src/match.js
var MINION_SPEED = 92;
var MINION_BITE_DAMAGE = 5;
var EMOTE_SECONDS = 2.2;
var SKULL_FLAMES = ["#0a1a10", "#123a1e", "#1e6a34", "#2ea84a", "#5ae070", "#9affa0", "#d8ffd8", "#f0fff0", "#ffffff"];
var PICKUP_KINDS = {
  heart: { effect: "heartPickup", label: "Vida +50" },
  potion: { effect: "potion", label: "Velocidade!" },
  orb: { effect: "xpOrb", label: "Poder!" }
};
var DAMAGE_SCALE = 0.45;
var COAST_MARGIN = 1;
var SLOTS = [["useBasic", "basic"], ["useFirst", "first"], ["useSecond", "second"], ["useSpecial", "special"], ["useUltimate", "ultimate"]];
var ULTIMATE_PER_SECOND = 0.85;
var ULTIMATE_PER_DAMAGE = 0.32;
var ULTIMATE_PER_KILL = 20;
var Match = class {
  /**
   * playerClassId/playerName: o jogador deste computador. humans: no multiplayer (no servidor),
   * a lista de pessoas [{ key, name, classId }] em vez de um jogador local. effects: camada de
   * efeitos (o servidor usa uma que só anota os efeitos para mandar aos jogadores).
   */
  constructor({ playerClassId, playerName, playerSkinId, seed: seed2 = Math.floor(Math.random() * 1e5), listener = () => {
  }, mapId = DEFAULT_MAP_ID, humans = null, effects = null, mode = "solo" }) {
    this.mode = mode === "duos" ? "duos" : "solo";
    this.seed = seed2;
    this.random = createRandom(seed2);
    this.listener = listener;
    this.mapId = MAPS[mapId] ? mapId : DEFAULT_MAP_ID;
    this.map = MAPS[this.mapId];
    this.island = getIsland(this.mapId, 7);
    this.obstacles = this.island.obstacles;
    this.blockers = this.obstacles.filter((obstacle) => obstacle.blocking);
    this.zone = new Zone(this.random, { spread: this.island.layout.zoneSpread ?? 50 });
    this.effects = effects ?? new EffectsLayer();
    this.nextEntityId = 1;
    this.time = 0;
    this.state = "countdown";
    this.countdownRemaining = COUNTDOWN_SECONDS;
    this.projectiles = [];
    this.tornadoes = [];
    this.pickups = [];
    this.chests = [];
    this.minions = [];
    this.telegraphs = [];
    this.scheduled = [];
    this.killFeed = [];
    this.cameraShake = { amplitude: 0, until: 0 };
    this.nextPickupAt = PICKUP_RESPAWN_SECONDS;
    this.winner = null;
    this.mechanics = new MapMechanics(this);
    this.fighters = this.createFighters(playerClassId, playerName, humans, playerSkinId);
    this.player = this.fighters.find((fighter) => fighter.isPlayer) ?? null;
    this.fighters.forEach((fighter, index) => {
      fighter.visibleFrom = 0.35 + index * 0.18;
      this.schedule(fighter.visibleFrom - 0.12, () => this.effects.spawn("blinkIn", { worldX: fighter.x, worldY: fighter.y }));
    });
    for (let index = 0; index < 5; index++) this.spawnPickup();
    this.spawnChests();
  }
  createFighters(playerClassId, playerName, humans, playerSkinId) {
    const names = [...BOT_NAMES].sort(() => this.random.next() - 0.5);
    const people = humans ?? [{ key: null, name: playerName, classId: playerClassId, skinId: playerSkinId, isLocal: true }];
    const slots = Array.from({ length: FIGHTER_COUNT }, (unused, index) => index).sort(() => this.random.next() - 0.5);
    const personBySlot = new Map(people.slice(0, FIGHTER_COUNT).map((person, index) => [slots[index], person]));
    const teamBySlot = new Map(slots.map((slot, order) => [slot, this.mode === "duos" ? Math.floor(order / 2) + 1 : null]));
    const fighters = [];
    for (let slot = 0; slot < FIGHTER_COUNT; slot++) {
      const angle = slot / FIGHTER_COUNT * Math.PI * 2 + this.random.range(-0.15, 0.15);
      const distance = this.random.range(205, 245);
      const person = personBySlot.get(slot);
      const classId = person && CLASSES[person.classId] ? person.classId : CLASS_ORDER[(slot + this.random.integer(0, 3)) % CLASS_ORDER.length];
      const position = this.findFreeSpot(WORLD_CENTER_X + Math.cos(angle) * distance, WORLD_CENTER_Y + Math.sin(angle) * distance);
      const fighter = new Fighter({ name: person ? person.name : names[slot], classDefinition: CLASSES[classId], isPlayer: Boolean(person?.isLocal), x: position.x, y: position.y, skinId: person ? person.skinId : this.random.chance(0.35) ? this.random.pick(SKIN_ORDER) : void 0, team: teamBySlot.get(slot) });
      if (person && !person.isLocal) {
        fighter.isHuman = true;
        fighter.humanKey = person.key;
        fighter.connected = true;
      }
      fighter.facingScreenAngle = worldDirectionToScreenAngle(WORLD_CENTER_X - fighter.x, WORLD_CENTER_Y - fighter.y);
      fighters.push(fighter);
    }
    return fighters;
  }
  /** Parceiros de dupla (no solo ninguém é aliado de ninguém). */
  areAllies(first, second) {
    return Boolean(first && second && first !== second && first.team === second.team);
  }
  /** Inimigos vivos num raio (sem o próprio lutador e sem o parceiro). */
  enemiesInRadius(worldX, worldY, radius, fighter) {
    return this.fightersInRadius(worldX, worldY, radius, fighter).filter((target) => !this.areAllies(target, fighter));
  }
  /** Quem recebe avisos pessoais (suprema pronta, item pego...): o jogador local ou uma pessoa do multiplayer. */
  notifies(fighter) {
    return Boolean(fighter && (fighter.isPlayer || fighter.isHuman));
  }
  /** Comando de quem controla o lutador: o jogador, a pessoa conectada ou o bot. */
  commandFor(fighter, playerCommand, deltaSeconds) {
    if (fighter.isPlayer) return playerCommand;
    if (fighter.isHuman && fighter.connected && fighter.remoteCommand) return fighter.remoteCommand;
    return thinkBot(this, fighter, deltaSeconds);
  }
  // ---------------------------------------------------------------- consultas
  get aliveFighters() {
    return this.fighters.filter((fighter) => fighter.alive);
  }
  isWalkable(worldX, worldY, radius = FIGHTER_RADIUS) {
    if (!this.island.isOnLand(worldX, worldY, radius + COAST_MARGIN)) return false;
    if (this.island.isInPond(worldX, worldY, radius)) return false;
    return this.blockers.every((obstacle) => Math.hypot(obstacle.x - worldX, obstacle.y - worldY) > obstacle.radius + radius);
  }
  findFreeSpot(worldX, worldY) {
    for (let attempt = 0; attempt < 60; attempt++) {
      const spread = attempt * 3;
      const x = worldX + this.random.range(-spread, spread), y = worldY + this.random.range(-spread, spread);
      if (this.isWalkable(x, y)) return { x, y };
    }
    return { x: WORLD_CENTER_X, y: WORLD_CENTER_Y };
  }
  aimFrom(fighter, targetX, targetY) {
    let directionX = targetX - fighter.x, directionY = targetY - fighter.y;
    const length = Math.hypot(directionX, directionY);
    if (length < 1e-3) {
      directionX = fighter.aimDirectionX;
      directionY = fighter.aimDirectionY;
    } else {
      directionX /= length;
      directionY /= length;
    }
    return { x: targetX, y: targetY, directionX, directionY, screenAngle: worldDirectionToScreenAngle(directionX, directionY) };
  }
  // ---------------------------------------------------------------- ciclo
  update(deltaSeconds, playerCommand) {
    this.time += deltaSeconds;
    if (this.state === "countdown") {
      this.countdownRemaining -= deltaSeconds;
      if (this.countdownRemaining <= 0) {
        this.state = "playing";
        this.listener({ type: "start" });
      }
    } else {
      if (this.state === "playing") this.zone.update(deltaSeconds);
      for (const fighter of this.fighters) {
        if (!fighter.alive) continue;
        if (this.state === "playing") this.addUltimateCharge(fighter, ULTIMATE_PER_SECOND * deltaSeconds);
        const command = this.commandFor(fighter, playerCommand, deltaSeconds);
        this.applyCommand(fighter, command, deltaSeconds);
      }
      this.separateFighters();
      this.updateProjectiles(deltaSeconds);
      this.updateTornadoes(deltaSeconds);
      this.updatePickups();
      this.updateChests();
      this.updateMinions(deltaSeconds);
      this.applyZoneDamage();
      this.mechanics.update(deltaSeconds);
    }
    this.runScheduled();
    this.telegraphs = this.telegraphs.filter((telegraph) => telegraph.expiresAt > this.time);
    this.effects.update(deltaSeconds);
  }
  runScheduled() {
    const due = this.scheduled.filter((task) => task.at <= this.time);
    this.scheduled = this.scheduled.filter((task) => task.at > this.time);
    for (const task of due) task.callback();
  }
  // ---------------------------------------------------------------- comandos
  /**
   * Aplica o comando de um lutador: movimento, mira e habilidades. Com prediction = true só move
   * e vira (o multiplayer usa no computador do jogador para o personagem responder na hora).
   */
  applyCommand(fighter, command, deltaSeconds, prediction = false) {
    const time = this.time;
    if (fighter.action) {
      fighter.action.elapsed += deltaSeconds;
      if (fighter.action.elapsed >= fighter.action.duration) fighter.action = null;
    }
    const aim = this.aimFrom(fighter, command.aimWorldX, command.aimWorldY);
    fighter.aimDirectionX = aim.directionX;
    fighter.aimDirectionY = aim.directionY;
    let moveX = 0, moveY = 0;
    const wantsToMove = Math.hypot(command.moveScreenX, command.moveScreenY) > 0.15;
    let wantedVelocityX = 0, wantedVelocityY = 0;
    if (wantsToMove && fighter.canMove(time)) {
      const direction = screenVectorToWorldDirection(command.moveScreenX, command.moveScreenY);
      const strength = Math.min(1, Math.hypot(command.moveScreenX, command.moveScreenY));
      const speed = fighter.currentSpeed(time) * strength * this.mechanics.speedMultiplier(fighter);
      wantedVelocityX = direction.x * speed;
      wantedVelocityY = direction.y * speed;
    }
    const grip = this.mechanics.iceGrip(fighter);
    if (grip === null) {
      fighter.slideVelocityX = wantedVelocityX;
      fighter.slideVelocityY = wantedVelocityY;
    } else {
      const blend = 1 - Math.exp(-grip * deltaSeconds);
      fighter.slideVelocityX += (wantedVelocityX - fighter.slideVelocityX) * blend;
      fighter.slideVelocityY += (wantedVelocityY - fighter.slideVelocityY) * blend;
    }
    moveX = fighter.slideVelocityX * deltaSeconds;
    moveY = fighter.slideVelocityY * deltaSeconds;
    if (fighter.dash) {
      const dash = fighter.dash;
      moveX = dash.directionX * dash.speed * deltaSeconds;
      moveY = dash.directionY * dash.speed * deltaSeconds;
      dash.remaining -= deltaSeconds;
      if (!prediction) this.dashHits(fighter);
    }
    moveX += fighter.knockbackX * deltaSeconds;
    moveY += fighter.knockbackY * deltaSeconds;
    fighter.knockbackX *= Math.pow(2e-3, deltaSeconds);
    fighter.knockbackY *= Math.pow(2e-3, deltaSeconds);
    const blocked = this.moveFighter(fighter, moveX, moveY);
    if (blocked && grip !== null) {
      fighter.slideVelocityX *= 0.3;
      fighter.slideVelocityY *= 0.3;
    }
    if (fighter.dash && (fighter.dash.remaining <= 0 || blocked)) fighter.dash = null;
    fighter.isMoving = wantsToMove && fighter.canMove(time) || Math.hypot(fighter.slideVelocityX, fighter.slideVelocityY) > 12;
    if (fighter.isMoving) fighter.walkCycle += deltaSeconds * (fighter.currentSpeed(time) / 38);
    const isAttacking = Boolean(fighter.action) || SLOTS.some(([commandKey]) => command[commandKey]);
    if (command.faceAim || isAttacking) fighter.facingScreenAngle = aim.screenAngle;
    else if (fighter.isMoving) fighter.facingScreenAngle = Math.atan2(command.moveScreenY, command.moveScreenX);
    if (!prediction && command.emote >= 1 && command.emote <= 4 && this.time >= (fighter.emoteReadyAt ?? 0)) this.showEmote(fighter, command.emote);
    if (prediction || this.state !== "playing" && this.state !== "ended") return;
    for (const [commandKey, slot] of SLOTS) {
      if (command[commandKey]) this.tryUseAbility(fighter, slot, aim);
    }
  }
  tryUseAbility(fighter, slot, aim) {
    const time = this.time;
    if (!fighter.canAct(time) || fighter.action) return false;
    if (fighter.cooldownReadyAt[slot] > time) return false;
    const ability = fighter.abilityFor(slot);
    if (!ability) return false;
    if (slot === "ultimate") {
      if (!fighter.ultimateReady) return false;
      fighter.ultimateCharge = 0;
      if (this.notifies(fighter)) this.listener({ type: "ultimateUsed", name: ability.name, fighter });
      this.shakeCamera(3, 0.3);
    }
    const cooldownReduction = slot === "basic" || slot === "ultimate" ? 0 : itemBonus(fighter, "cooldownReduction");
    fighter.cooldownReadyAt[slot] = time + ability.cooldown * (1 - cooldownReduction);
    if (ability.id !== "smokeBomb") fighter.invisibleUntil = Math.min(fighter.invisibleUntil, time);
    fighter.action = { pose: ability.pose, elapsed: 0, duration: ability.actionTime };
    fighter.facingScreenAngle = aim.screenAngle;
    ability.cast(this, fighter, aim);
    if (this.notifies(fighter) && slot !== "basic" && slot !== "ultimate") this.listener({ type: "abilityUsed", slot, fighter });
    return true;
  }
  /** Terreno onde dá para pisar (sem contar árvores e pedras): dentro da ilha e fora do lago. */
  isTerrainWalkable(worldX, worldY, radius = FIGHTER_RADIUS) {
    return this.island.isOnLand(worldX, worldY, radius + COAST_MARGIN) && !this.island.isInPond(worldX, worldY, radius);
  }
  /**
   * Move com colisão suave: obstáculos redondos empurram o lutador para fora pela borda
   * (assim ele desliza em volta de troncos e pedras), e na beira da água ou do lago ele
   * escorrega ao longo da margem. Retorna true se andou bem menos do que queria.
   */
  moveFighter(fighter, moveX, moveY) {
    const wanted = Math.hypot(moveX, moveY);
    if (wanted === 0) return false;
    let candidateX = fighter.x + moveX, candidateY = fighter.y + moveY;
    if (!this.isTerrainWalkable(candidateX, candidateY)) {
      let found = false;
      for (const angle of [0.5, -0.5, 1, -1, 1.45, -1.45]) {
        const cosine = Math.cos(angle), sine = Math.sin(angle), scale2 = Math.cos(angle);
        const tryX = fighter.x + (moveX * cosine - moveY * sine) * scale2, tryY = fighter.y + (moveX * sine + moveY * cosine) * scale2;
        if (this.isTerrainWalkable(tryX, tryY)) {
          candidateX = tryX;
          candidateY = tryY;
          found = true;
          break;
        }
      }
      if (!found) return true;
    }
    for (let pass = 0; pass < 2; pass++) {
      for (const obstacle of this.blockers) {
        const deltaX = candidateX - obstacle.x, deltaY = candidateY - obstacle.y, minimum = obstacle.radius + FIGHTER_RADIUS;
        if (Math.abs(deltaX) > minimum || Math.abs(deltaY) > minimum) continue;
        const distance = Math.hypot(deltaX, deltaY);
        if (distance >= minimum) continue;
        const normalX = distance > 1e-3 ? deltaX / distance : 1, normalY = distance > 1e-3 ? deltaY / distance : 0;
        candidateX = obstacle.x + normalX * minimum;
        candidateY = obstacle.y + normalY * minimum;
      }
    }
    if (!this.isTerrainWalkable(candidateX, candidateY)) return true;
    const moved = Math.hypot(candidateX - fighter.x, candidateY - fighter.y);
    fighter.x = candidateX;
    fighter.y = candidateY;
    return moved < wanted * 0.5;
  }
  pushOutOfObstacles(fighter) {
    for (const obstacle of this.blockers) {
      const deltaX = fighter.x - obstacle.x, deltaY = fighter.y - obstacle.y;
      const distance = Math.hypot(deltaX, deltaY) || 0.01, minimum = obstacle.radius + FIGHTER_RADIUS;
      if (distance < minimum) {
        fighter.x = obstacle.x + deltaX / distance * minimum;
        fighter.y = obstacle.y + deltaY / distance * minimum;
      }
    }
  }
  separateFighters() {
    const alive = this.aliveFighters;
    for (let first = 0; first < alive.length; first++) {
      for (let second = first + 1; second < alive.length; second++) {
        const fighterA = alive[first], fighterB = alive[second];
        const deltaX = fighterB.x - fighterA.x, deltaY = fighterB.y - fighterA.y;
        const distance = Math.hypot(deltaX, deltaY) || 0.01, minimum = FIGHTER_RADIUS * 2;
        if (distance >= minimum) continue;
        const push = (minimum - distance) / 2;
        const pushX = deltaX / distance * push, pushY = deltaY / distance * push;
        if (this.isWalkable(fighterA.x - pushX, fighterA.y - pushY)) {
          fighterA.x -= pushX;
          fighterA.y -= pushY;
        }
        if (this.isWalkable(fighterB.x + pushX, fighterB.y + pushY)) {
          fighterB.x += pushX;
          fighterB.y += pushY;
        }
      }
    }
  }
  addUltimateCharge(fighter, amount) {
    const wasReady = fighter.ultimateReady;
    fighter.ultimateCharge = Math.min(ULTIMATE_FULL, fighter.ultimateCharge + amount);
    if (!wasReady && fighter.ultimateReady && this.notifies(fighter)) this.listener({ type: "ultimateReady", fighter });
  }
  // ---------------------------------------------------------------- API usada pelas habilidades
  schedule(delaySeconds, callback) {
    this.scheduled.push({ at: this.time + delaySeconds, callback });
  }
  telegraph(worldX, worldY, radius, durationSeconds, color, options = {}) {
    this.telegraphs.push({ x: worldX, y: worldY, radius, color, createdAt: this.time, expiresAt: this.time + durationSeconds, source: options.source ?? "ability" });
  }
  shakeCamera(amplitude, durationSeconds) {
    if (amplitude >= this.cameraShake.amplitude || this.time > this.cameraShake.until) {
      this.cameraShake = { amplitude, until: this.time + durationSeconds };
    }
  }
  damageFighter(target, amount, source, options = {}) {
    if (!target.alive) return;
    if (source && this.areAllies(source, target)) return;
    let finalAmount = amount * DAMAGE_SCALE * (source ? source.damageMultiplier(this.time) : 1) * (1 - itemBonus(target, "damageReduction"));
    if (source && source !== target) {
      target.lastAttacker = source;
      target.lastAttackedAt = this.time;
    }
    target.lastDamageCause = source ? null : options.cause ?? "A zona";
    if (target.shieldUntil > this.time) finalAmount *= 0.3;
    finalAmount = Math.max(1, Math.round(finalAmount));
    target.health -= finalAmount;
    if (options.lifeSteal && source?.alive) source.health = Math.min(source.maximumHealth, source.health + finalAmount * options.lifeSteal);
    if (source && source !== target && source.alive) this.addUltimateCharge(source, finalAmount * ULTIMATE_PER_DAMAGE);
    target.flashUntil = this.time + 0.08;
    target.hitReactUntil = this.time + 0.16;
    if (options.stun) target.stunnedUntil = Math.max(target.stunnedUntil, this.time + options.stun);
    if (options.stun) this.effects.spawn("stunned", { follow: target, stopAfter: options.stun });
    if (options.root) target.rootedUntil = Math.max(target.rootedUntil, this.time + options.root);
    if (options.knockback) {
      const fromX = options.fromX ?? source?.x ?? target.x, fromY = options.fromY ?? source?.y ?? target.y;
      const deltaX = target.x - fromX, deltaY = target.y - fromY, distance = Math.hypot(deltaX, deltaY) || 1;
      target.knockbackX += deltaX / distance * options.knockback * 6;
      target.knockbackY += deltaY / distance * options.knockback * 6;
    }
    if (options.impactEffect) this.effects.spawn(options.impactEffect, { worldX: target.x, worldY: target.y, height: 22 });
    if (options.poison) this.poison(target, source, options.poison);
    const palette = target.isPlayer ? void 0 : ["#1a0508", "#4a2a08", "#8c5a14", "#d4a02a", "#ffd84a", "#ffe89a", "#fff4cc", "#ffffff"];
    this.effects.spawn("damageNumber", { worldX: target.x + this.random.range(-4, 4), worldY: target.y, height: 40, text: `-${finalAmount}`, damageTargetId: target.id, ...palette ? { palette } : {} });
    if (target.isPlayer) this.shakeCamera(2, 0.12);
    if (target.isHuman) this.listener({ type: "hurt", fighter: target });
    if (target.health <= 0) this.eliminate(target, source);
  }
  /** Veneno: dano em pedaços ao longo do tempo (a Sombra usa). */
  poison(target, source, { damage, ticks, interval }) {
    if (target.poisonedUntil > this.time) return;
    target.poisonedUntil = this.time + ticks * interval;
    this.effects.spawn("poisoned", { follow: target, height: 6, stopAfter: ticks * interval });
    for (let tick = 1; tick <= ticks; tick++) this.schedule(tick * interval, () => {
      if (target.alive) this.damageFighter(target, damage, source && source.alive ? source : null, { cause: "O veneno" });
    });
  }
  healFighter(fighter, amount) {
    if (!fighter.alive) return;
    const healed = Math.min(amount, fighter.maximumHealth - fighter.health);
    fighter.health += healed;
    if (healed > 0) {
      this.effects.spawn("damageNumber", {
        worldX: fighter.x,
        worldY: fighter.y,
        height: 40,
        text: `+${Math.round(healed)}`,
        palette: ["#062010", "#0c3a1c", "#14602a", "#2a9a3c", "#5ad25a", "#9af08a", "#d8ffcc", "#ffffff"]
      });
    }
  }
  fightersInRadius(worldX, worldY, radius, excluded) {
    return this.aliveFighters.filter((fighter) => fighter !== excluded && Math.hypot(fighter.x - worldX, fighter.y - worldY) <= radius + FIGHTER_RADIUS);
  }
  damageArea(worldX, worldY, radius, amount, source, options = {}) {
    for (const target of this.fightersInRadius(worldX, worldY, radius, source)) {
      this.damageFighter(target, amount, source, { ...options, fromX: worldX, fromY: worldY });
    }
  }
  damageCone(fighter, aim, range, arcRadians, amount, options = {}) {
    for (const target of this.fightersInRadius(fighter.x, fighter.y, range, fighter)) {
      const deltaX = target.x - fighter.x, deltaY = target.y - fighter.y, distance = Math.hypot(deltaX, deltaY) || 1;
      const cosine = (deltaX * aim.directionX + deltaY * aim.directionY) / distance;
      if (distance < FIGHTER_RADIUS * 2 || cosine >= Math.cos(arcRadians / 2)) this.damageFighter(target, amount, fighter, options);
    }
  }
  damageLine(fighter, aim, length, width2, amount, options = {}) {
    for (const target of this.aliveFighters) {
      if (target === fighter) continue;
      const deltaX = target.x - fighter.x, deltaY = target.y - fighter.y;
      const along2 = deltaX * aim.directionX + deltaY * aim.directionY;
      const across = Math.abs(deltaX * aim.directionY - deltaY * aim.directionX);
      if (along2 > -4 && along2 < length && across < width2 + FIGHTER_RADIUS) this.damageFighter(target, amount, fighter, options);
    }
  }
  spawnProjectile(owner, aim, specification) {
    const projectile = {
      netKind: "projectile",
      netId: this.nextEntityId++,
      owner,
      alive: true,
      x: owner.x + aim.directionX * 10,
      y: owner.y + aim.directionY * 10,
      directionX: aim.directionX,
      directionY: aim.directionY,
      traveled: 0,
      hitFighters: /* @__PURE__ */ new Set(),
      ...specification
    };
    projectile.effect = this.effects.spawn(specification.effect, {
      follow: projectile,
      height: PROJECTILE_SCREEN_HEIGHT,
      angle: aim.screenAngle,
      ...specification.effectOptions ?? {}
    });
    this.projectiles.push(projectile);
  }
  updateProjectiles(deltaSeconds) {
    for (const projectile of this.projectiles) {
      const step = projectile.speed * deltaSeconds;
      projectile.x += projectile.directionX * step;
      projectile.y += projectile.directionY * step;
      projectile.traveled += step;
      if (projectile.traveled > projectile.range) {
        projectile.alive = false;
        continue;
      }
      const hitsObstacle = this.blockers.some((obstacle) => Math.hypot(obstacle.x - projectile.x, obstacle.y - projectile.y) < obstacle.radius + 2);
      if (hitsObstacle || !this.island.isOnLand(projectile.x, projectile.y, -40)) {
        projectile.alive = false;
        if (projectile.impact) projectile.impact(projectile.x, projectile.y);
        continue;
      }
      for (const target of this.aliveFighters) {
        if (target === projectile.owner || projectile.hitFighters.has(target) || this.areAllies(target, projectile.owner)) continue;
        if (Math.hypot(target.x - projectile.x, target.y - projectile.y) > projectile.hitRadius + FIGHTER_RADIUS) continue;
        projectile.hitFighters.add(target);
        this.damageFighter(target, projectile.damage, projectile.owner, {
          knockback: 10,
          fromX: projectile.x - projectile.directionX * 10,
          fromY: projectile.y - projectile.directionY * 10,
          impactEffect: projectile.impactEffect,
          poison: projectile.poison
        });
        if (projectile.impact) projectile.impact(projectile.x, projectile.y);
        if (!projectile.pierce) {
          projectile.alive = false;
          break;
        }
      }
    }
    for (const projectile of this.projectiles) if (!projectile.alive) projectile.effect.instance.stop();
    this.projectiles = this.projectiles.filter((projectile) => projectile.alive);
  }
  startDash(fighter, aim, distance, durationSeconds, options) {
    fighter.dash = { directionX: aim.directionX, directionY: aim.directionY, speed: distance / durationSeconds, remaining: durationSeconds, hitFighters: /* @__PURE__ */ new Set(), options };
  }
  dashHits(fighter) {
    const dash = fighter.dash;
    for (const target of this.fightersInRadius(fighter.x, fighter.y, 12, fighter)) {
      if (dash.hitFighters.has(target)) continue;
      dash.hitFighters.add(target);
      this.damageFighter(target, dash.options.damage, fighter, { stun: dash.options.stun, knockback: 22, impactEffect: dash.options.impactEffect });
    }
  }
  teleport(fighter, targetX, targetY) {
    for (let step = 0; step <= 10; step++) {
      const blend = step / 10;
      const x = targetX + (fighter.x - targetX) * blend, y = targetY + (fighter.y - targetY) * blend;
      if (this.isWalkable(x, y)) {
        fighter.x = x;
        fighter.y = y;
        return;
      }
    }
  }
  spawnTornado(owner, aim) {
    const tornado = {
      netKind: "tornado",
      netId: this.nextEntityId++,
      owner,
      alive: true,
      x: owner.x + aim.directionX * 16,
      y: owner.y + aim.directionY * 16,
      directionX: aim.directionX,
      directionY: aim.directionY,
      life: 3.4,
      nextHitAt: this.time + 0.1
    };
    tornado.effect = this.effects.spawn("tornado", { follow: tornado });
    this.tornadoes.push(tornado);
  }
  updateTornadoes(deltaSeconds) {
    for (const tornado of this.tornadoes) {
      tornado.life -= deltaSeconds;
      tornado.x += tornado.directionX * 72 * deltaSeconds;
      tornado.y += tornado.directionY * 72 * deltaSeconds;
      if (tornado.life <= 0 || !this.island.isOnLand(tornado.x, tornado.y, 0)) tornado.alive = false;
      if (this.time >= tornado.nextHitAt) {
        tornado.nextHitAt = this.time + 0.4;
        for (const target of this.fightersInRadius(tornado.x, tornado.y, 24, tornado.owner)) {
          this.damageFighter(target, 7, tornado.owner, { knockback: -12, fromX: tornado.x, fromY: tornado.y });
        }
      }
    }
    for (const tornado of this.tornadoes) if (!tornado.alive) tornado.effect.instance.stop();
    this.tornadoes = this.tornadoes.filter((tornado) => tornado.alive);
  }
  showEmote(fighter, kind) {
    fighter.emote = { kind, until: this.time + EMOTE_SECONDS };
    fighter.emoteReadyAt = this.time + 1.5;
  }
  // ---------------------------------------------------------------- baús
  /** Baús espalhados pelo mapa no começo da partida, longe uns dos outros. */
  spawnChests() {
    for (let attempt = 0; this.chests.length < CHEST_COUNT && attempt < 200; attempt++) {
      const angle = this.random.range(0, Math.PI * 2), distance = this.random.range(40, 240);
      const spot = this.findFreeSpot(this.zone.centerX + Math.cos(angle) * distance, this.zone.centerY + Math.sin(angle) * distance);
      if (!this.isWalkable(spot.x, spot.y) || this.island.terrainAt?.(spot.x, spot.y)) continue;
      if (this.chests.some((chest) => Math.hypot(chest.x - spot.x, chest.y - spot.y) < 70)) continue;
      if (Math.hypot(spot.x - 320, spot.y - 320) < 50) continue;
      this.chests.push({ netKind: "chest", netId: this.nextEntityId++, x: spot.x, y: spot.y, opened: false, openedAt: 0 });
    }
  }
  updateChests() {
    for (const chest of this.chests) {
      if (chest.opened) continue;
      const opener = this.aliveFighters.find((fighter) => Math.hypot(fighter.x - chest.x, fighter.y - chest.y) < 13);
      if (opener) this.openChest(chest, opener);
    }
  }
  openChest(chest, fighter) {
    chest.opened = true;
    chest.openedAt = this.time;
    this.effects.spawn("chestOpen", { worldX: chest.x, worldY: chest.y, stopAfter: 2.2 });
    const choices = ITEM_ORDER.filter((itemId2) => !fighter.hasItem(itemId2));
    if (!choices.length) {
      this.healFighter(fighter, CHEST_HEAL);
      return;
    }
    const itemId = this.random.pick(choices);
    fighter.giveItem(itemId);
    this.effects.spawn("damageNumber", { worldX: fighter.x, worldY: fighter.y, height: 52, text: ITEMS[itemId].name, palette: ["#1e1206", "#4a2c08", "#86520c", "#c48412", "#f0b424", "#ffe066", "#fff6c4", "#ffffff"] });
    if (this.notifies(fighter)) this.listener({ type: "item", itemId, fighter });
  }
  // ---------------------------------------------------------------- caveiras do Necromante
  spawnMinion(owner, worldX, worldY, lifeSeconds) {
    const minion = { netKind: "minion", netId: this.nextEntityId++, owner, x: worldX, y: worldY, life: lifeSeconds, nextBiteAt: this.time + 0.6, alive: true };
    minion.effect = this.effects.spawn("flyingSkull", { follow: minion, palette: SKULL_FLAMES, hover: 14 });
    this.minions.push(minion);
    return minion;
  }
  updateMinions(deltaSeconds) {
    for (const minion of this.minions) {
      minion.life -= deltaSeconds;
      if (minion.life <= 0 || !minion.owner.alive) {
        minion.alive = false;
        continue;
      }
      let target = null, best = 250;
      for (const fighter of this.aliveFighters) {
        if (fighter === minion.owner || this.areAllies(fighter, minion.owner) || fighter.isInvisible(this.time)) continue;
        const distance2 = Math.hypot(fighter.x - minion.x, fighter.y - minion.y);
        if (distance2 < best) {
          best = distance2;
          target = fighter;
        }
      }
      const goalX = target ? target.x : minion.owner.x + Math.cos(this.time * 2 + minion.netId) * 22;
      const goalY = target ? target.y : minion.owner.y + Math.sin(this.time * 2 + minion.netId) * 22;
      const deltaX = goalX - minion.x, deltaY = goalY - minion.y, distance = Math.hypot(deltaX, deltaY);
      if (distance > 6) {
        const step = Math.min(distance, MINION_SPEED * deltaSeconds);
        minion.x += deltaX / distance * step;
        minion.y += deltaY / distance * step;
      }
      if (target && distance < 12 && this.time >= minion.nextBiteAt) {
        minion.nextBiteAt = this.time + 0.9;
        this.damageFighter(target, MINION_BITE_DAMAGE, minion.owner, { impactEffect: "hitSpark" });
      }
    }
    for (const minion of this.minions) {
      if (minion.alive) continue;
      minion.effect.instance.stop();
      this.effects.spawn("poof", { worldX: minion.x, worldY: minion.y, height: 10 });
    }
    this.minions = this.minions.filter((minion) => minion.alive);
  }
  // ---------------------------------------------------------------- itens
  spawnPickup() {
    if (this.pickups.length >= PICKUP_LIMIT) return;
    for (let attempt = 0; attempt < 30; attempt++) {
      const angle = this.random.range(0, Math.PI * 2), distance = this.random.range(0, Math.max(20, this.zone.radius * 0.85));
      const x = this.zone.centerX + Math.cos(angle) * distance, y = this.zone.centerY + Math.sin(angle) * distance;
      if (!this.isWalkable(x, y, 10)) continue;
      const kind = this.random.pick(["heart", "heart", "potion", "orb"]);
      const pickup = { netKind: "pickup", netId: this.nextEntityId++, kind, x, y, alive: true };
      pickup.effect = this.effects.spawn(PICKUP_KINDS[kind].effect, { follow: pickup });
      this.pickups.push(pickup);
      return;
    }
  }
  updatePickups() {
    if (this.time >= this.nextPickupAt) {
      this.nextPickupAt = this.time + PICKUP_RESPAWN_SECONDS;
      this.spawnPickup();
    }
    for (const pickup of this.pickups) {
      const collector = this.fightersInRadius(pickup.x, pickup.y, 8, null)[0];
      if (!collector) continue;
      pickup.alive = false;
      this.effects.spawn("collectBurst", { worldX: pickup.x, worldY: pickup.y, height: 10 });
      if (pickup.kind === "heart") this.healFighter(collector, 50);
      if (pickup.kind === "potion") {
        collector.hasteUntil = this.time + 5;
        this.effects.spawn("haste", { follow: collector, stopAfter: 5 });
      }
      if (pickup.kind === "orb") {
        collector.empoweredUntil = this.time + 6;
        this.effects.spawn("rage", { follow: collector, stopAfter: 6 });
      }
      if (this.notifies(collector)) this.listener({ type: "pickup", label: PICKUP_KINDS[pickup.kind].label, fighter: collector });
    }
    for (const pickup of this.pickups) if (!pickup.alive || !this.zone.contains(pickup.x, pickup.y)) {
      pickup.alive = false;
      pickup.effect.instance.stop();
    }
    this.pickups = this.pickups.filter((pickup) => pickup.alive);
  }
  applyZoneDamage() {
    if (this.state !== "playing") return;
    for (const fighter of this.aliveFighters) {
      if (this.zone.contains(fighter.x, fighter.y)) continue;
      if (this.time - fighter.lastZoneDamageAt < 0.5) continue;
      fighter.lastZoneDamageAt = this.time;
      this.damageFighter(fighter, this.zone.damagePerSecond * 0.5, null, { cause: "A zona" });
    }
  }
  // ---------------------------------------------------------------- eliminações
  eliminate(fighter, source) {
    if (!fighter.alive) return;
    fighter.alive = false;
    fighter.health = 0;
    fighter.eliminatedBy = source;
    fighter.action = null;
    fighter.dash = null;
    fighter.invisibleUntil = 0;
    if (source && source !== fighter) {
      source.kills++;
      this.addUltimateCharge(source, ULTIMATE_PER_KILL);
      if (!source.isPlayer && !source.isHuman && this.random.chance(0.3)) this.showEmote(source, this.random.pick([1, 2]));
    }
    fighter.dyingSince = this.time;
    this.schedule(DYING_SECONDS, () => {
      this.effects.spawn("poof", { worldX: fighter.x, worldY: fighter.y, height: 6 });
      this.effects.spawn("soulRise", { worldX: fighter.x, worldY: fighter.y });
    });
    fighter.eliminatedByCause = source ? null : fighter.lastDamageCause ?? "A zona";
    const entry = { killer: source ? source.name : fighter.eliminatedByCause, victim: fighter.name, involvesPlayer: fighter.isPlayer || source?.isPlayer, at: this.time };
    this.killFeed.push(entry);
    this.listener({ type: "elimination", entry, fighter, source });
    const teammates = this.fighters.filter((other) => other.team === fighter.team);
    const teamWiped = teammates.every((other) => !other.alive);
    if (teamWiped) {
      const aliveTeams2 = new Set(this.aliveFighters.map((other) => other.team));
      const placement = aliveTeams2.size + 1;
      for (const member of teammates) member.placement = placement;
      this.listener({ type: "teamEliminated", team: fighter.team, placement, members: teammates });
      for (const member of teammates) if (this.notifies(member)) this.listener({ type: "playerEliminated", placement, killer: member === fighter ? entry.killer : member.eliminatedBy?.name ?? member.eliminatedByCause, fighter: member });
    } else if (this.notifies(fighter)) {
      this.listener({ type: "playerDown", fighter, killer: entry.killer });
    }
    const aliveTeams = new Set(this.aliveFighters.map((other) => other.team));
    if (aliveTeams.size <= 1 && this.state === "playing" && this.aliveFighters.length > 0) {
      this.state = "ended";
      this.winner = this.aliveFighters[0];
      const winners = this.fighters.filter((other) => other.team === this.winner.team);
      for (const member of winners) member.placement = 1;
      if (winners.some((member) => this.notifies(member))) this.effects.spawn("confetti", { worldX: this.winner.x, worldY: this.winner.y, height: 60 });
      this.listener({ type: "matchEnded", winner: this.winner, winners });
    }
  }
};

// src/net/webSocket.js
import { createHash } from "node:crypto";
var HANDSHAKE_GUID = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11";
var OPCODE_CONTINUATION = 0;
var OPCODE_TEXT = 1;
var OPCODE_BINARY = 2;
var OPCODE_CLOSE = 8;
var OPCODE_PING = 9;
var OPCODE_PONG = 10;
function encodeFrame(opcode, payload) {
  const length = payload.length;
  let header;
  if (length < 126) {
    header = Buffer.from([128 | opcode, length]);
  } else if (length < 65536) {
    header = Buffer.alloc(4);
    header[0] = 128 | opcode;
    header[1] = 126;
    header.writeUInt16BE(length, 2);
  } else {
    header = Buffer.alloc(10);
    header[0] = 128 | opcode;
    header[1] = 127;
    header.writeBigUInt64BE(BigInt(length), 2);
  }
  return Buffer.concat([header, payload]);
}
function acceptWebSocket(request, socket, head3, { maximumMessageBytes = 4096 } = {}) {
  const key = request.headers["sec-websocket-key"];
  if (request.headers.upgrade?.toLowerCase() !== "websocket" || typeof key !== "string" || key.length < 16) {
    socket.end("HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n");
    return null;
  }
  const accept = createHash("sha1").update(key + HANDSHAKE_GUID).digest("base64");
  socket.write(["HTTP/1.1 101 Switching Protocols", "Upgrade: websocket", "Connection: Upgrade", `Sec-WebSocket-Accept: ${accept}`, "", ""].join("\r\n"));
  socket.setNoDelay(true);
  let buffered = Buffer.alloc(0), fragments = [], closed = false;
  const connection = {
    remoteAddress: request.socket.remoteAddress,
    onMessage: () => {
    },
    onClose: () => {
    },
    get isOpen() {
      return !closed;
    },
    send(text) {
      if (closed || socket.destroyed) return;
      socket.write(encodeFrame(OPCODE_TEXT, Buffer.from(text, "utf8")));
    },
    close(code = 1e3) {
      if (closed) return;
      closed = true;
      const payload = Buffer.alloc(2);
      payload.writeUInt16BE(code, 0);
      if (!socket.destroyed) socket.end(encodeFrame(OPCODE_CLOSE, payload));
      connection.onClose();
    }
  };
  const fail = () => {
    if (!closed) {
      closed = true;
      socket.destroy();
      connection.onClose();
    }
  };
  socket.on("data", (chunk) => {
    buffered = Buffer.concat([buffered, chunk]);
    while (buffered.length >= 2) {
      const first = buffered[0], second = buffered[1];
      const isFinal = (first & 128) !== 0, opcode = first & 15, masked = (second & 128) !== 0;
      let length = second & 127, offset = 2;
      if (length === 126) {
        if (buffered.length < 4) return;
        length = buffered.readUInt16BE(2);
        offset = 4;
      } else if (length === 127) {
        if (buffered.length < 10) return;
        const big = buffered.readBigUInt64BE(2);
        if (big > BigInt(maximumMessageBytes)) return fail();
        length = Number(big);
        offset = 10;
      }
      if (!masked || length > maximumMessageBytes) return fail();
      if (buffered.length < offset + 4 + length) return;
      const mask = buffered.subarray(offset, offset + 4);
      const payload = Buffer.from(buffered.subarray(offset + 4, offset + 4 + length));
      for (let index = 0; index < payload.length; index++) payload[index] ^= mask[index & 3];
      buffered = buffered.subarray(offset + 4 + length);
      if (opcode === OPCODE_CLOSE) {
        connection.close();
        return;
      }
      if (opcode === OPCODE_PING) {
        if (!socket.destroyed) socket.write(encodeFrame(OPCODE_PONG, payload));
        continue;
      }
      if (opcode === OPCODE_PONG) continue;
      if (opcode === OPCODE_BINARY) return fail();
      if (opcode === OPCODE_TEXT || opcode === OPCODE_CONTINUATION) {
        fragments.push(payload);
        const total = fragments.reduce((sum, part) => sum + part.length, 0);
        if (total > maximumMessageBytes) return fail();
        if (!isFinal) continue;
        const text = Buffer.concat(fragments).toString("utf8");
        fragments = [];
        connection.onMessage(text);
      }
    }
  });
  socket.on("close", () => {
    if (!closed) {
      closed = true;
      connection.onClose();
    }
  });
  socket.on("error", () => fail());
  if (head3 && head3.length) setImmediate(() => socket.emit("data", head3));
  return connection;
}

// src/net/protocol.js
var MULTIPLAYER_PATH = "/ws/arena-arcana";
var ROOM_CAPACITY = 8;
var LOBBY_SECONDS = 12;
var TICK_RATE = 30;
var SNAPSHOT_RATE = 15;
var MAXIMUM_MESSAGE_BYTES = 2048;
var COMMAND_BUTTONS = ["useBasic", "useFirst", "useSecond", "useSpecial", "useUltimate"];
var ROOM_CODE_LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ";
var round1 = (value) => Math.round(value * 10) / 10;
var round2 = (value) => Math.round(value * 100) / 100;
var finiteOr = (value, fallback) => Number.isFinite(value) ? value : fallback;
var clamp2 = (value, minimum, maximum) => Math.max(minimum, Math.min(maximum, value));
function decodeCommand(encoded) {
  if (!Array.isArray(encoded)) return null;
  let moveScreenX = clamp2(finiteOr(Number(encoded[0]), 0), -1, 1), moveScreenY = clamp2(finiteOr(Number(encoded[1]), 0), -1, 1);
  const length = Math.hypot(moveScreenX, moveScreenY);
  if (length > 1) {
    moveScreenX /= length;
    moveScreenY /= length;
  }
  const buttons = Number.isInteger(encoded[4]) ? encoded[4] : 0;
  const command = {
    moveScreenX,
    moveScreenY,
    aimWorldX: clamp2(finiteOr(Number(encoded[2]), 0), -200, 900),
    aimWorldY: clamp2(finiteOr(Number(encoded[3]), 0), -200, 900),
    faceAim: encoded[5] === 1,
    emote: Number.isInteger(encoded[6]) && encoded[6] >= 1 && encoded[6] <= 4 ? encoded[6] : 0
  };
  COMMAND_BUTTONS.forEach((key, index) => {
    command[key] = Boolean(buttons & 1 << index);
  });
  return command;
}
function itemMask(fighter) {
  let mask = 0;
  ITEM_ORDER.forEach((itemId, index) => {
    if (fighter.items?.includes(itemId)) mask |= 1 << index;
  });
  return mask;
}
var PICKUP_KINDS2 = ["heart", "potion", "orb"];
function encodeFighter(fighter) {
  const action = fighter.action ? [fighter.action.pose, round2(fighter.action.elapsed), round2(fighter.action.duration)] : 0;
  return {
    i: fighter.id,
    x: round1(fighter.x),
    y: round1(fighter.y),
    h: Math.round(fighter.health),
    a: round2(fighter.facingScreenAngle),
    m: fighter.isMoving ? 1 : 0,
    al: fighter.alive ? 1 : 0,
    act: action,
    d: fighter.dash ? 1 : 0,
    st: round2(fighter.stunnedUntil),
    ro: round2(fighter.rootedUntil),
    sh: round2(fighter.shieldUntil),
    ha: round2(fighter.hasteUntil),
    em: round2(fighter.empoweredUntil),
    fl: round2(fighter.flashUntil),
    hr: round2(fighter.hitReactUntil),
    dy: fighter.dyingSince === null ? -1 : round2(fighter.dyingSince),
    u: Math.floor(fighter.ultimateCharge),
    k: fighter.kills,
    p: fighter.placement,
    iv: round2(fighter.invisibleUntil),
    mh: fighter.maximumHealth,
    it: itemMask(fighter),
    eo: fighter.emote ? [fighter.emote.kind, round2(fighter.emote.until)] : 0
  };
}
function encodeSharedState(match, events) {
  const zone = match.zone;
  return JSON.stringify({
    type: "state",
    t: round2(match.time),
    s: match.state,
    c: round2(match.countdownRemaining),
    w: match.winner ? match.winner.id : 0,
    z: [round1(zone.centerX), round1(zone.centerY), round1(zone.radius), zone.phaseIndex, round2(zone.phaseTime), zone.isShrinking ? 1 : 0],
    wx: round2(match.mechanics.weather.intensity),
    f: match.fighters.map(encodeFighter),
    p: match.projectiles.map((projectile) => [projectile.netId, round1(projectile.x), round1(projectile.y), round2(projectile.directionX), round2(projectile.directionY), projectile.speed]),
    k: match.pickups.map((pickup) => [pickup.netId, PICKUP_KINDS2.indexOf(pickup.kind), round1(pickup.x), round1(pickup.y)]),
    n: match.tornadoes.map((tornado) => [tornado.netId, round1(tornado.x), round1(tornado.y), round2(tornado.directionX), round2(tornado.directionY)]),
    b: match.chests.filter((chest) => chest.opened).map((chest) => chest.netId),
    mn: match.minions.filter((minion) => minion.alive).map((minion) => [minion.netId, round1(minion.x), round1(minion.y)]),
    g: match.telegraphs.map((telegraph) => [round1(telegraph.x), round1(telegraph.y), telegraph.radius, telegraph.color, round2(telegraph.createdAt), round2(telegraph.expiresAt), telegraph.source]),
    e: events
  });
}
function encodePersonalState(fighter, acknowledgedSequence = 0) {
  return JSON.stringify({
    ack: acknowledgedSequence,
    // último comando do jogador que o servidor já usou
    cd: ["basic", "first", "second", "special", "ultimate"].map((slot) => round2(fighter.cooldownReadyAt[slot])),
    kb: [round1(fighter.knockbackX), round1(fighter.knockbackY)],
    sv: [round1(fighter.slideVelocityX), round1(fighter.slideVelocityY)],
    ds: fighter.dash ? [round2(fighter.dash.directionX), round2(fighter.dash.directionY), round1(fighter.dash.speed), round2(fighter.dash.remaining)] : 0
  });
}
function joinState(personalText, sharedText) {
  return `{"me":${personalText},${sharedText.slice(1)}`;
}
function encodeEffectOptions(options) {
  const encoded = {};
  for (const [key, value] of Object.entries(options)) {
    if (value === void 0 || typeof value === "function") continue;
    if (key === "follow") {
      if (value) encoded.follow = value.netKind ? { k: value.netKind, i: value.netId } : { k: "fighter", i: value.id };
      continue;
    }
    if (typeof value === "number") encoded[key] = round2(value);
    else if (typeof value === "object" && value !== null && !Array.isArray(value)) continue;
    else encoded[key] = value;
  }
  return encoded;
}

// src/net/recordingEffects.js
var RecordingEffects = class {
  constructor() {
    this.effects = [];
    this.pending = [];
    this.nextEffectId = 1;
  }
  spawn(name, options = {}) {
    const id = this.nextEffectId++;
    this.pending.push({ e: "fx", id, n: name, o: encodeEffectOptions(options) });
    const recorder = this;
    const instance = { stopped: false, stop() {
      if (!this.stopped) {
        this.stopped = true;
        recorder.pending.push({ e: "stop", id });
      }
    }, done: () => instance.stopped };
    return { id, name, instance, worldX: options.worldX ?? 0, worldY: options.worldY ?? 0, age: 0 };
  }
  stop(effect) {
    if (effect) effect.instance.stop();
  }
  update() {
  }
  draw() {
  }
  /** Entrega o que foi anotado desde a última vez. */
  take() {
    const events = this.pending;
    this.pending = [];
    return events;
  }
  /** Para eventos que não são efeitos (eliminação, avisos do mapa, tremor de tela). */
  record(event) {
    this.pending.push(event);
  }
};

// src/progression.js
function experienceForMatch({ placement, kills, durationSeconds, fighterCount }) {
  const top = (share) => placement <= Math.max(1, Math.ceil(fighterCount * share));
  let placementBonus = 0;
  if (placement === 1) placementBonus = 100;
  else if (placement === 2) placementBonus = 60;
  else if (top(0.4)) placementBonus = 40;
  else if (top(0.6)) placementBonus = 20;
  return 20 + kills * 15 + placementBonus + Math.min(60, Math.round(durationSeconds * 0.3));
}
var experienceToNext = (level2) => 100 + 50 * (level2 - 1);
function levelInfo(totalExperience = 0) {
  let level2 = 1, remaining = Math.max(0, Math.floor(totalExperience));
  while (remaining >= experienceToNext(level2)) {
    remaining -= experienceToNext(level2);
    level2 += 1;
  }
  return { level: level2, current: remaining, needed: experienceToNext(level2), progress: remaining / experienceToNext(level2) };
}
function competitorCount(fighterCount, mode) {
  return mode === "duos" ? Math.ceil(fighterCount / 2) : fighterCount;
}

// src/net/rooms.js
var MESSAGES_PER_SECOND = 90;
var ROOM_LINGER_SECONDS = 10;
var NAME_PATTERN = /[^\p{L}\p{N} _.-]/gu;
var PRIVATE_ROOM_IDLE_SECONDS = 600;
function cleanName(text) {
  const name = String(text ?? "").replace(NAME_PATTERN, "").trim().slice(0, 12);
  return name || "Jogador";
}
function allowedSkin(skinId, account) {
  if (!SKINS2[skinId]) return DEFAULT_SKIN;
  if (!account) return skinId;
  return isSkinUnlocked(skinId, levelInfo(account.xp ?? 0).level) ? skinId : DEFAULT_SKIN;
}
var Room = class {
  /** code: salas com código são privadas (só entra quem sabe o código) e quem criou decide quando começar. */
  constructor(manager, { mapChoice, mode = "solo", code = null }) {
    this.id = randomUUID().slice(0, 8);
    this.manager = manager;
    this.mapChoice = mapChoice;
    this.mode = mode;
    this.code = code;
    this.host = null;
    this.players = [];
    this.state = "lobby";
    this.createdAt = Date.now();
    this.startsAt = Date.now() + (manager.lobbySeconds ?? LOBBY_SECONDS) * 1e3;
    this.lobbyTimer = setInterval(() => this.lobbyTick(), 500);
  }
  get isPrivate() {
    return Boolean(this.code);
  }
  get isJoinable() {
    return this.state === "lobby" && this.players.length < ROOM_CAPACITY;
  }
  add(player) {
    this.players.push(player);
    player.room = this;
    if (!this.host) this.host = player;
    this.lobbyTick();
  }
  remove(player) {
    this.players = this.players.filter((other) => other !== player);
    if (player.fighter) player.fighter.connected = false;
    player.room = null;
    if (this.host === player) this.host = this.players[0] ?? null;
    if (this.players.length === 0) this.close();
    else this.lobbyTick();
  }
  broadcast(message) {
    const text = typeof message === "string" ? message : JSON.stringify(message);
    for (const player of this.players) player.connection.send(text);
  }
  lobbyTick() {
    if (this.state !== "lobby") return;
    if (this.isPrivate && Date.now() - this.createdAt > PRIVATE_ROOM_IDLE_SECONDS * 1e3) {
      this.broadcast({ type: "error", message: "A sala ficou parada tempo demais e foi fechada." });
      this.close();
      return;
    }
    const startsIn = Math.max(0, Math.ceil((this.startsAt - Date.now()) / 1e3));
    const players = this.players.map((player) => ({ name: player.name, classId: player.classId }));
    for (const player of this.players) {
      player.connection.send(JSON.stringify({
        type: "lobby",
        room: this.id,
        players,
        startsIn,
        capacity: ROOM_CAPACITY,
        mode: this.mode,
        code: this.code,
        isHost: this.isPrivate && player === this.host,
        waitingForHost: this.isPrivate
      }));
    }
    if (this.players.length >= ROOM_CAPACITY || !this.isPrivate && startsIn <= 0) this.start();
  }
  /** Quem criou a sala com código aperta "Começar agora". */
  startNow(player) {
    if (this.state === "lobby" && this.isPrivate && player === this.host) this.start();
  }
  start() {
    clearInterval(this.lobbyTimer);
    this.state = "playing";
    const mapId = pickMapId(this.mapChoice);
    const seed2 = Math.floor(Math.random() * 1e9);
    this.recorder = new RecordingEffects();
    this.match = new Match({
      mapId,
      seed: seed2,
      effects: this.recorder,
      listener: (event) => this.onMatchEvent(event),
      mode: this.mode,
      humans: this.players.map((player) => ({ key: player.key, name: player.name, classId: player.classId, skinId: player.skinId }))
    });
    const shake = this.match.shakeCamera.bind(this.match);
    this.match.shakeCamera = (amplitude, durationSeconds) => {
      this.recorder.record({ e: "sh", a: amplitude, d: durationSeconds });
      shake(amplitude, durationSeconds);
    };
    const fighterByKey = new Map(this.match.fighters.filter((fighter) => fighter.isHuman).map((fighter) => [fighter.humanKey, fighter]));
    const fighters = this.match.fighters.map((fighter) => ({
      i: fighter.id,
      name: fighter.name,
      classId: fighter.classDefinition.id,
      human: fighter.isHuman ? 1 : 0,
      x: fighter.x,
      y: fighter.y,
      team: fighter.team,
      skin: fighter.skinId
    }));
    const chests = this.match.chests.map((chest) => [chest.netId, Math.round(chest.x * 10) / 10, Math.round(chest.y * 10) / 10]);
    for (const player of this.players) {
      player.fighter = fighterByKey.get(player.key);
      player.connection.send(JSON.stringify({ type: "start", room: this.id, mapId, seed: seed2, mode: this.mode, you: player.fighter.id, fighters, chests }));
    }
    this.reported = /* @__PURE__ */ new Set();
    this.tickCount = 0;
    this.manager.onRoomStart?.(this);
    this.gameTimer = setInterval(() => this.gameTick(), 1e3 / TICK_RATE);
  }
  gameTick() {
    const match = this.match;
    match.update(1 / TICK_RATE, null);
    this.tickCount++;
    if (this.tickCount % Math.round(TICK_RATE / SNAPSHOT_RATE) !== 0) return;
    const shared = encodeSharedState(match, this.recorder.take());
    for (const player of this.players) {
      if (!player.fighter) continue;
      player.connection.send(joinState(encodePersonalState(player.fighter, player.lastSequence ?? 0), shared));
    }
    if (match.state === "ended" && !this.endedAt) this.endedAt = Date.now();
    if (this.endedAt && Date.now() - this.endedAt > ROOM_LINGER_SECONDS * 1e3) this.close();
  }
  onMatchEvent(event) {
    const record = (payload) => this.recorder.record(payload);
    switch (event.type) {
      case "start":
        record({ e: "go" });
        break;
      case "elimination":
        record({ e: "elim", killer: event.entry.killer, victim: event.entry.victim, vi: event.fighter.id, si: event.source?.id ?? 0 });
        break;
      case "teamEliminated":
        record({ e: "team", p: event.placement, m: event.members.map((member) => member.id) });
        for (const member of event.members) if (member.isHuman) this.report(member);
        break;
      case "playerDown":
        record({ e: "down", f: event.fighter.id });
        break;
      case "item":
        record({ e: "it", f: event.fighter.id, id: event.itemId });
        break;
      case "matchEnded":
        record({ e: "end", w: event.winner.id, ws: event.winners.map((member) => member.id) });
        for (const member of event.winners) if (member.isHuman) this.report(member);
        break;
      case "ultimateReady":
        record({ e: "ur", f: event.fighter.id });
        break;
      case "ultimateUsed":
        record({ e: "uu", f: event.fighter.id, n: event.name });
        break;
      case "pickup":
        record({ e: "pk", f: event.fighter.id, l: event.label });
        break;
      case "mapAlert":
        record({ e: "ma", t: event.text });
        break;
      case "mapHint":
        record({ e: "mh", f: event.fighter.id, t: event.text });
        break;
      default:
    }
  }
  /** Resultado de uma pessoa (quando ela cai ou vence): vai para a conta, se ela entrou numa. */
  report(fighter) {
    if (this.reported.has(fighter.id)) return;
    this.reported.add(fighter.id);
    const player = this.players.find((candidate) => candidate.fighter === fighter) ?? this.manager.playersByKey.get(fighter.humanKey);
    if (!player?.account) return;
    const result = {
      classId: fighter.classDefinition.id,
      placement: fighter.placement,
      kills: fighter.kills,
      durationSeconds: Math.round(this.match.time),
      fighterCount: this.match.fighters.length,
      mode: this.mode
    };
    Promise.resolve(this.manager.onMatchResult?.(player.account, result)).catch((error) => console.error("Erro ao salvar resultado:", error));
  }
  close() {
    if (this.state === "closed") return;
    this.state = "closed";
    clearInterval(this.lobbyTimer);
    clearInterval(this.gameTimer);
    for (const player of this.players) player.room = null;
    this.manager.rooms.delete(this);
    if (this.code) this.manager.roomsByCode.delete(this.code);
  }
};
var RoomManager = class {
  constructor({ authenticate, onMatchResult, lobbySeconds, onRoomStart }) {
    this.authenticate = authenticate;
    this.onMatchResult = onMatchResult;
    this.lobbySeconds = lobbySeconds;
    this.onRoomStart = onRoomStart;
    this.rooms = /* @__PURE__ */ new Set();
    this.roomsByCode = /* @__PURE__ */ new Map();
    this.playersByKey = /* @__PURE__ */ new Map();
  }
  newCode() {
    for (let attempt = 0; attempt < 50; attempt++) {
      const code = Array.from({ length: 4 }, () => ROOM_CODE_LETTERS[randomInt(ROOM_CODE_LETTERS.length)]).join("");
      if (!this.roomsByCode.has(code)) return code;
    }
    return null;
  }
  /** room: "quick" (sala aberta do mesmo modo), "create" (sala nova com código) ou "join" (pelo código). */
  join(player, { room: roomChoice = "quick", code = "" } = {}) {
    if (player.room) player.room.remove(player);
    let room;
    if (roomChoice === "join") {
      room = this.roomsByCode.get(String(code).toUpperCase());
      if (!room) {
        player.connection.send(JSON.stringify({ type: "error", message: "N\xE3o achei uma sala com esse c\xF3digo." }));
        return;
      }
      if (!room.isJoinable) {
        player.connection.send(JSON.stringify({ type: "error", message: room.state === "lobby" ? "Essa sala est\xE1 cheia." : "Essa partida j\xE1 come\xE7ou." }));
        return;
      }
    } else if (roomChoice === "create") {
      const newCode = this.newCode();
      if (!newCode) {
        player.connection.send(JSON.stringify({ type: "error", message: "N\xE3o deu para criar a sala agora. Tente de novo." }));
        return;
      }
      room = new Room(this, { mapChoice: player.mapChoice, mode: player.mode, code: newCode });
      this.rooms.add(room);
      this.roomsByCode.set(newCode, room);
    } else {
      room = [...this.rooms].find((candidate) => candidate.isJoinable && !candidate.isPrivate && candidate.mode === player.mode);
      if (!room) {
        room = new Room(this, { mapChoice: player.mapChoice, mode: player.mode });
        this.rooms.add(room);
      }
    }
    room.add(player);
  }
  connect(connection) {
    const player = { key: randomUUID(), connection, name: "Jogador", classId: "mage", mapChoice: "aleatorio", mode: "solo", skinId: DEFAULT_SKIN, account: null, room: null, fighter: null, budget: MESSAGES_PER_SECOND, budgetAt: Date.now() };
    this.playersByKey.set(player.key, player);
    connection.onMessage = (text) => this.onMessage(player, text);
    connection.onClose = () => {
      if (player.room) player.room.remove(player);
      setTimeout(() => this.playersByKey.delete(player.key), 6e4);
    };
  }
  async onMessage(player, text) {
    const now = Date.now();
    player.budget = Math.min(MESSAGES_PER_SECOND, player.budget + (now - player.budgetAt) / 1e3 * MESSAGES_PER_SECOND);
    player.budgetAt = now;
    if (player.budget < 1) return;
    player.budget -= 1;
    let message;
    try {
      message = JSON.parse(text);
    } catch {
      return;
    }
    if (!message || typeof message !== "object") return;
    if (message.type === "input") {
      if (player.fighter && player.room?.state === "playing") {
        player.fighter.remoteCommand = decodeCommand(message.command);
        if (Number.isInteger(message.s)) player.lastSequence = message.s;
      }
      return;
    }
    if (message.type === "join") {
      player.account = typeof message.token === "string" && message.token ? await this.authenticate?.(message.token) ?? null : null;
      player.name = player.account ? cleanName(player.account.username) : cleanName(message.name);
      player.classId = CLASS_ORDER.includes(message.classId) ? message.classId : "mage";
      player.mapChoice = MAP_ORDER.includes(message.mapChoice) ? message.mapChoice : "aleatorio";
      player.mode = message.mode === "duos" ? "duos" : "solo";
      player.skinId = allowedSkin(message.skinId, player.account);
      player.fighter = null;
      if (!player.connection.isOpen) return;
      const roomChoice = ["quick", "create", "join"].includes(message.room) ? message.room : "quick";
      this.join(player, { room: roomChoice, code: typeof message.code === "string" ? message.code.slice(0, 4) : "" });
      return;
    }
    if (message.type === "startNow" && player.room) {
      player.room.startNow(player);
      return;
    }
    if (message.type === "leave" && player.room) player.room.remove(player);
  }
};
function attachArenaMultiplayer(httpServer, options = {}) {
  const manager = new RoomManager(options);
  httpServer.on("upgrade", (request, socket, head3) => {
    const { pathname } = new URL(request.url, "http://localhost");
    if (pathname !== MULTIPLAYER_PATH) {
      socket.destroy();
      return;
    }
    const connection = acceptWebSocket(request, socket, head3, { maximumMessageBytes: MAXIMUM_MESSAGE_BYTES });
    if (connection) manager.connect(connection);
  });
  return {
    get roomCount() {
      return manager.rooms.size;
    },
    close() {
      for (const room of [...manager.rooms]) room.close();
    }
  };
}
export {
  CLASS_ORDER,
  attachArenaMultiplayer,
  competitorCount,
  experienceForMatch,
  levelInfo
};
