import { KITE } from '../../../explainers/stories/board';

// Everything on the poster, painted from its numbers.
export const PAPERS = [['#e8593f', '#f6c244'], ['#2f8f8c', '#f3e6c8'], ['#f0a23b', '#a8331f'], ['#7a4f9a', '#f2a7a0'], ['#3f74b5', '#f6c244'], ['#d94f70', '#fbe3b5']];

export const sky = (g, w, h, late = 0.55) => {
  const c = g.createLinearGradient(0, 0, 0, h);
  c.addColorStop(0, late > 0.8 ? '#1b2a4a' : '#28507e');
  c.addColorStop(0.45, late > 0.8 ? '#6c4a72' : '#7fa9bf');
  c.addColorStop(0.78, late > 0.8 ? '#e07b56' : '#f3c98b');
  c.addColorStop(1, late > 0.8 ? '#f4b86a' : '#f7dfb2');
  g.fillStyle = c;
  g.fillRect(0, 0, w, h);
};

const paper = (g, w, h, [a, second], plain) => {
  const b = plain ? a : second;
  const p = KITE.map(([x, y]) => [x * w, y * h]);
  const m = [0, -0.12 * h];
  const tri = (i, j, colour, dark) => {
    g.beginPath(); g.moveTo(...m); g.lineTo(...p[i]); g.lineTo(...p[j]); g.closePath();
    g.fillStyle = colour; g.fill();
    if (dark) { g.fillStyle = `rgba(30,10,0,${dark})`; g.fill(); }
  };
  tri(3, 0, a, 0); tri(0, 1, b, 0.04); tri(1, 2, a, 0.14); tri(2, 3, b, 0.08);
};

// A kite, about its own middle. `t` seconds move its tail; `flat` leaves tail and sticks away.
export const kite = (g, s, { t = 0, plain = false, flat = plain, tail = true } = {}) => {
  const { w, h } = s;
  const colours = PAPERS[(s.c ?? s.id ?? 0) % PAPERS.length];
  if (tail && !flat) {
    g.strokeStyle = 'rgba(40,20,10,.55)'; g.lineWidth = Math.max(0.6, w * 0.014); g.beginPath();
    const at = (k) => [Math.sin(k * 1.15 - t * 3.2 + (s.id || 0)) * w * 0.05 * k, h * 0.5 + k * h * 0.105];
    g.moveTo(0, h * 0.5);
    for (let k = 0; k <= 7; k += 0.5) g.lineTo(...at(k));
    g.stroke();
    for (let k = 1; k <= 7; k += 1.5) {
      const [x, y] = at(k);
      const r = w * 0.075;
      g.fillStyle = colours[k % 3 < 1.5 ? 1 : 0];
      g.beginPath(); g.moveTo(x, y); g.lineTo(x - r, y - r * 0.62); g.lineTo(x - r, y + r * 0.62); g.closePath(); g.moveTo(x, y); g.lineTo(x + r, y - r * 0.62); g.lineTo(x + r, y + r * 0.62); g.closePath(); g.fill();
    }
  }
  paper(g, w, h, colours, plain);
  if (!flat) {
    g.strokeStyle = 'rgba(60,30,10,.5)'; g.lineWidth = Math.max(0.6, w * 0.018);
    g.beginPath(); g.moveTo(0, -h / 2); g.lineTo(0, h / 2); g.moveTo(-w / 2, -0.12 * h); g.quadraticCurveTo(0, -0.24 * h, w / 2, -0.12 * h); g.stroke();
  }
};

const sun = (g, { w, h }) => {
  const c = g.createRadialGradient(0, 0, 0, 0, 0, w * 0.95);
  c.addColorStop(0, 'rgba(255,214,120,.55)'); c.addColorStop(1, 'rgba(255,214,120,0)');
  g.fillStyle = c; g.beginPath(); g.arc(0, 0, w * 0.95, 0, 7); g.fill();
  g.fillStyle = '#ffd776'; g.beginPath(); g.ellipse(0, 0, w / 2, h / 2, 0, 0, 7); g.fill();
};

const cloud = (g, { w, h }) => {
  g.fillStyle = 'rgba(255,250,240,.94)';
  g.beginPath();
  [[-0.26, 0.12, 0.22], [-0.02, -0.08, 0.32], [0.26, 0.1, 0.23], [0, 0.18, 0.26]].forEach(([x, y, r]) => { g.moveTo((x + r) * w, y * h); g.ellipse(x * w, y * h, r * w, r * h * 1.15, 0, 0, 7); });
  g.fill();
};

const roofs = (g, { w, h }) => {
  g.fillStyle = '#4a3040'; g.fillRect(-w / 2, -h / 2 + h * 0.42, w, h * 0.58);
  for (let i = 0; i < 11; i += 1) {
    const x = -w / 2 + (i * w) / 11;
    const up = h * (0.12 + 0.30 * Math.abs(Math.sin(i * 12.9)));
    g.fillStyle = i % 2 ? '#573748' : '#412a39';
    g.fillRect(x, h * -0.08 - up * 0.6, w / 11 + 1, h * 0.6 + up);
    g.fillStyle = 'rgba(255,205,120,.85)';
    for (let k = 0; k < 3; k += 1) if (Math.sin(i * 7.7 + k * 3.1) > 0.1) g.fillRect(x + (w / 11) * (0.2 + k * 0.26), h * 0.06 + ((i * k) % 3) * h * 0.1, w * 0.011, h * 0.06);
  }
};

const KINDS = { kite, sun, cloud, roofs };

export const shape = (g, s, options) => {
  g.save();
  g.translate(s.x, s.y);
  g.rotate(s.r || 0);
  KINDS[s.kind](g, s, options);
  g.restore();
};

// A line round a shape, in screen units, whatever the zoom is.
export const outline = (g, s, colour, width) => {
  g.save();
  g.translate(s.x, s.y); g.rotate(s.r || 0);
  g.strokeStyle = colour; g.lineWidth = width; g.lineJoin = 'round';
  g.beginPath();
  if (s.kind === 'kite') KITE.forEach(([x, y], i) => (i ? g.lineTo(x * s.w, y * s.h) : g.moveTo(x * s.w, y * s.h)));
  else if (s.kind === 'roofs') g.rect(-s.w / 2, -s.h / 2, s.w, s.h);
  else g.ellipse(0, 0, s.w / 2, s.h / 2, 0, 0, 7);
  g.closePath(); g.stroke();
  g.restore();
};

export const SHEET = [800, 500];
export const POSTER = [
  { id: 1, kind: 'sun', x: 610, y: 150, w: 104, h: 104, r: 0 },
  { id: 2, kind: 'cloud', x: 190, y: 116, w: 190, h: 74, r: 0 },
  { id: 3, kind: 'roofs', x: 400, y: 446, w: 820, h: 130, r: 0 },
  { id: 4, kind: 'kite', x: 300, y: 214, w: 104, h: 136, r: -0.28, c: 0 },
  { id: 5, kind: 'kite', x: 470, y: 262, w: 72, h: 96, r: 0.3, c: 1 },
];

export const note = (g, text, x, y, { colour = '#16140f', back = '#f6f1e7', size = 15, align = 'left' } = {}) => {
  g.font = `560 ${size}px Inter, system-ui, sans-serif`;
  const w = g.measureText(text).width;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  g.fillStyle = back; g.fillRect(left - 8, y - size * 0.95, w + 16, size * 1.7);
  g.fillStyle = colour; g.textBaseline = 'middle'; g.fillText(text, left, y); g.textBaseline = 'alphabetic';
};
