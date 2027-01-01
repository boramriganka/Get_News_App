// Just enough colour for the palette piece: OKLCH there and back, contrast, and the search for
// the nearest readable lightness. Written for this page; CustomColors uses culori for the first two.
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const open = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const shut = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);

export const isHex = (t) => /^#?[\da-f]{6}$/i.test(t);
export const linear = (hex) => [1, 3, 5].map((i) => open(parseInt(hex.slice(i, i + 2), 16) / 255));
const hexOf = (rgb) => `#${rgb.map((v) => Math.round(clamp(shut(clamp(v))) * 255).toString(16).padStart(2, '0')).join('')}`;

const labOf = ([r, g, b]) => {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
};
const rgbOf = ([L, a, b]) => {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
};

export const lab = (hex) => labOf(linear(hex));
export const oklch = (hex) => { const [l, a, b] = lab(hex); return { l, c: Math.hypot(a, b), h: ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360 }; };

// A screen cannot show every colour there is. What it cannot show loses strength, and keeps its
// hue and its lightness.
export const fromOklch = (l, c, h) => {
  const at = (k) => rgbOf([clamp(l), k * Math.cos((h * Math.PI) / 180), k * Math.sin((h * Math.PI) / 180)]);
  const fits = (rgb) => rgb.every((v) => v >= -0.0001 && v <= 1.0001);
  if (fits(at(c))) return hexOf(at(c));
  let [low, high] = [0, c];
  for (let i = 0; i < 18; i += 1) { const mid = (low + high) / 2; if (fits(at(mid))) low = mid; else high = mid; }
  return hexOf(at(low));
};

export const luminance = (hex) => { const [r, g, b] = linear(hex); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contrast = (a, b) => { const [x, y] = [luminance(a), luminance(b)]; return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
export const mix = (a, b, t) => { const [p, q] = [lab(a), lab(b)]; return hexOf(rgbOf(p.map((v, i) => v + (q[i] - v) * t))); };

// Walks away from the colour in both directions until something passes.
export const nearestLightness = (hex, passes) => {
  if (passes(hex)) return hex;
  const { l, c, h } = oklch(hex);
  for (let d = 0.005; d <= 1; d += 0.005) {
    for (const next of [l - d, l + d]) {
      if (next >= 0 && next <= 1) { const found = fromOklch(next, c, h); if (passes(found)) return found; }
    }
  }
  return null;
};

const fit = (hex, backs, least) => nearestLightness(hex, (c) => backs.every((b) => contrast(c, b) >= least)) || (luminance(backs[0]) > 0.18 ? '#000000' : '#ffffff');

// The part of the system the demo paints with, by the rules the piece describes.
export const grow = (brand, dark) => {
  const [page, ink] = dark ? ['#1a1a1a', '#f2f2f2'] : ['#ffffff', '#1a1a1a'];
  const [raised, sunken] = dark ? ['#252525', '#2e2e2e'] : ['#ffffff', '#f4f4f4'];
  const backs = [page, raised, sunken];
  const button = dark ? fit(brand, [page], 3) : brand;
  const label = [page, ink].find((c) => contrast(c, button) >= 4.5) || (contrast('#000000', button) > contrast('#ffffff', button) ? '#000000' : '#ffffff');
  const { l, c, h } = oklch(button);
  const shade = (by) => fromOklch(l + by, c, h);
  const down = l > 0.3 && contrast(shade(-0.085), label) >= 4.5;
  const way = down || contrast(shade(0.085), label) < 4.5 ? -1 : 1;
  const soft = mix(page, button, dark ? 0.2 : 0.13);
  return { page, raised, sunken, ink, inkSoft: fit(mix(ink, page, 0.32), backs, 4.5), line: mix(ink, page, 0.84), button, label, hover: shade(0.04 * way), pressed: shade(0.085 * way), edge: fit(button, backs, 3), soft, link: fit(button, [...backs, soft], 4.5), way };
};

/* ---------- Who sees what ---------- */

// Colour blindness as 3 by 3 matrices on linear light, at full strength (Machado and others, 2009).
export const EYES = {
  protanopia: [0.152286, 1.052583, -0.204868, 0.114503, 0.786281, 0.099216, -0.003882, -0.048116, 1.051998],
  deuteranopia: [0.367322, 0.860646, -0.227968, 0.280085, 0.672501, 0.047413, -0.01182, 0.04294, 0.968881],
  tritanopia: [1.255528, -0.076749, -0.178779, -0.078411, 0.930809, 0.147602, 0.004733, 0.691367, 0.3039],
};
export const seenBy = (hex, eye) => {
  const m = EYES[eye];
  if (!m) return hex;
  const [r, g, b] = linear(hex);
  return hexOf([0, 3, 6].map((i) => m[i] * r + m[i + 1] * g + m[i + 2] * b));
};
const views = (hex) => [null, ...Object.keys(EYES)].map((e) => lab(seenBy(hex, e)).map((v) => v * 100));
const apart = (p, q) => Math.min(...p.map((v, i) => Math.hypot(v[0] - q[i][0], v[1] - q[i][1], v[2] - q[i][2])));

// How close the two most alike of these come, for whoever sees them worst.
export const closest = (list) => {
  const v = list.map(views);
  let least = Infinity;
  v.forEach((p, i) => v.slice(i + 1).forEach((q) => { least = Math.min(least, apart(p, q)); }));
  return least;
};

let pool = null;
// Starts with one colour and keeps adding whichever is hardest to mix up with those it has.
export const sixFrom = (first, page) => {
  if (!pool) {
    pool = [];
    for (let l = 0.32; l < 0.93; l += 0.06) for (const c of [0.06, 0.11, 0.17]) for (let h = 0; h < 360; h += 15) pool.push(fromOklch(l, c, h));
    pool = [...new Set(pool)].map((hex) => ({ hex, v: views(hex) }));
  }
  const usable = pool.filter((p) => contrast(p.hex, page) >= 3);
  const out = [fit(first, [page], 3)];
  const room = usable.map((p) => apart(p.v, views(out[0])));
  while (out.length < 6) {
    const next = usable[room.indexOf(Math.max(...room))];
    out.push(next.hex);
    usable.forEach((p, i) => { room[i] = Math.min(room[i], apart(p.v, next.v)); });
  }
  return out;
};
// Six hues at the same distance on the wheel, which is what one tries first.
export const sixHues = (first) => { const { h } = oklch(first); return Array.from({ length: 6 }, (_, i) => fromOklch(0.62, 0.16, h + i * 60)); };
