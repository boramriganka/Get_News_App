import { pose } from '../../../explainers/stories/walk';

// Draws the walker from the side: a yellow jacket, a dark pack, a scarf that comes after him.
const COAT = '#e3a32c';
const FAR = '#b77c18';
const LEG = '#2b2f3f';
const LEG_FAR = '#1d202c';
const SKIN = '#e0a382';
const PACK = '#3f5a5c';
const SCARF = '#2f8f8c';

export const drawWalker = (g, v, x, ground, scale, options = {}) => {
  const p = pose(v, options);
  const at = ([a, b]) => [x + (a - v) * scale, ground - b * scale];
  const line = (points, width, colour) => {
    g.strokeStyle = colour;
    g.lineWidth = width * scale;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    points.map(at).forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b)));
    g.stroke();
  };
  const limb = (i) => {
    const { knee, ankle, pitch } = p.legs[i];
    const c = i ? LEG_FAR : LEG;
    line([p.hip, knee], 0.17, c);
    line([knee, ankle], 0.125, c);
    line([[ankle[0] - 0.05, ankle[1] - 0.05], [ankle[0] + 0.15 * Math.cos(pitch), ankle[1] - 0.05 + 0.15 * Math.sin(pitch)]], 0.09, '#6d4327');
  };
  const arm = (i) => {
    const c = i ? FAR : COAT;
    line([p.shoulder, p.arms[i].elbow, p.arms[i].hand], 0.115, c);
    g.fillStyle = SKIN;
    const [a, b] = at(p.arms[i].hand);
    g.beginPath(); g.arc(a, b, 0.05 * scale, 0, 7); g.fill();
  };

  if (p.sit > 0.02) { g.fillStyle = '#6b655c'; const [a] = at([p.hip[0], 0]); g.beginPath(); g.ellipse(a, ground, 0.37 * scale, 0.33 * scale * p.sit, 0, Math.PI, 0); g.fill(); }
  arm(1); limb(1);
  // the pack is on his back, or on the ground beside him
  const back = [p.hip[0] - p.up[1] * 0.19 + p.up[0] * 0.16, p.hip[1] + 0.13];
  const packFrom = p.sit > 0.5 ? [v - 0.62, 0.17] : back;
  const packTo = p.sit > 0.5 ? [v - 0.62, 0.45] : [back[0] + p.up[0] * 0.34, back[1] + p.up[1] * 0.34];
  line([packFrom, packTo], 0.25, PACK);
  limb(0);
  line([[p.hip[0], p.hip[1] + 0.03], [p.neck[0], p.neck[1] - 0.10]], 0.28, COAT);
  line([[p.hip[0], p.hip[1] - 0.01], [p.hip[0], p.hip[1] + 0.05]], 0.27, COAT);
  const flap = Math.sin((options.t || 0) * 5 + v * 3) * 0.03;
  const go = options.go === undefined ? 1 : options.go;
  line([[p.neck[0] - 0.02, p.neck[1]], [p.neck[0] - 0.20, p.neck[1] - 0.05 + flap], [p.neck[0] - 0.24 - 0.16 * go, p.neck[1] - 0.18 + 0.16 * go - flap]], 0.07, SCARF);
  line([[p.neck[0] - 0.05, p.neck[1] + 0.005], [p.neck[0] + 0.07, p.neck[1] - 0.01]], 0.10, SCARF);
  const [hx, hy] = at(p.head);
  g.fillStyle = SKIN; g.beginPath(); g.ellipse(hx, hy, 0.103 * scale, 0.125 * scale, 0.1, 0, 7); g.fill();
  g.beginPath(); g.arc(hx + 0.108 * scale, hy + 0.015 * scale, 0.022 * scale, 0, 7); g.fill();
  g.fillStyle = '#3a2519'; g.beginPath(); g.ellipse(hx - 0.03 * scale, hy - 0.045 * scale, 0.125 * scale, 0.105 * scale, -0.25, Math.PI * 0.72, Math.PI * 2.02); g.fill();
  arm(0);
  if (p.sit > 0.8) {
    const [a, b] = at(p.arms[0].hand);
    g.fillStyle = '#f3efe7'; g.fillRect(a - 0.02 * scale, b - 0.09 * scale, 0.10 * scale, 0.10 * scale);
    g.strokeStyle = 'rgba(200,195,185,.7)'; g.lineWidth = Math.max(1, 0.018 * scale); g.beginPath();
    for (let k = 0; k <= 8; k += 1) { const y = b - (0.13 + k * 0.035) * scale; const w = Math.sin(k * 0.8 - (options.t || 0) * 2) * 0.025 * scale; if (k) g.lineTo(a + 0.03 * scale + w, y); else g.moveTo(a + 0.03 * scale + w, y); }
    g.stroke();
  }
  return p;
};

// A canvas as sharp as the screen. Returns its 2D context, scaled to CSS pixels.
export const sharp = (canvas) => {
  const { clientWidth: w, clientHeight: h } = canvas;
  const d = Math.min(2.5, window.devicePixelRatio || 1);
  if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d)) { canvas.width = Math.round(w * d); canvas.height = Math.round(h * d); }
  const g = canvas.getContext('2d');
  g.setTransform(d, 0, 0, d, 0, 0);
  return { g, w, h };
};
