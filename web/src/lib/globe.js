// Orthographic globe maths. Pure, so it can be tested without a canvas.
const RAD = Math.PI / 180;
const COLS = 144;
const STEP = 2.5;

export function toVector([lon, lat]) {
  const a = lon * RAD;
  const b = lat * RAD;
  return [Math.cos(b) * Math.sin(a), Math.sin(b), Math.cos(b) * Math.cos(a)];
}

export function toLonLat([x, y, z]) {
  return [Math.atan2(x, z) / RAD, Math.asin(y / Math.hypot(x, y, z)) / RAD];
}

// Turn the sphere until the point at `view` faces the reader. z > 0 is the near side.
export function rotate([x, y, z], [lon, lat]) {
  const a = lon * RAD;
  const b = lat * RAD;
  const depth = x * Math.sin(a) + z * Math.cos(a);
  return [
    x * Math.cos(a) - z * Math.sin(a),
    y * Math.cos(b) - depth * Math.sin(b),
    y * Math.sin(b) + depth * Math.cos(b),
  ];
}

// Shortest signed turn in degrees from one longitude to another.
export function turn(from, to) {
  return ((((to - from) % 360) + 540) % 360) - 180;
}

// Great-circle points between two places, lifted off the surface in proportion to distance.
export function greatCircle(a, b, count) {
  const p = toVector(a);
  const q = toVector(b);
  const angle = Math.acos(Math.min(1, Math.max(-1, p[0] * q[0] + p[1] * q[1] + p[2] * q[2])));
  return Array.from({ length: count + 1 }, (_, i) => {
    const t = i / count;
    const m = angle ? Math.sin((1 - t) * angle) / Math.sin(angle) : 1 - t;
    const n = angle ? Math.sin(t * angle) / Math.sin(angle) : t;
    const lift = 1 + 0.16 * angle * Math.sin(Math.PI * t);
    return p.map((v, k) => (v * m + q[k] * n) * lift);
  });
}

// Cells narrow towards the poles, so drop columns there to keep dot spacing even.
export function decodeLand(mask) {
  const bytes = atob(mask);
  const cells = [];
  for (let i = 0; i < bytes.length * 8; i++) {
    if (!(bytes.charCodeAt(i >> 3) & (128 >> (i & 7)))) continue;
    const lat = 77.5 - Math.floor(i / COLS) * STEP;
    const col = i % COLS;
    const keep = Math.cos(lat * RAD);
    if (Math.floor((col + 1) * keep) !== Math.floor(col * keep)) cells.push([col * STEP - 178.75, lat]);
  }
  return cells;
}

const AFRICA = [[-19, 12], [-18, 28], [-7, 36.2], [11, 38], [25, 33], [32.4, 31.6], [35, 27], [38, 20], [43, 12.3], [52, 12.5], [52, -26], [32, -36], [17, -36], [8, -2], [8, 3], [-9, 3]];
export function inAfrica([x, y]) {
  let inside = false;
  AFRICA.forEach(([ax, ay], i) => {
    const [bx, by] = AFRICA[(i + 1) % AFRICA.length];
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
  });
  return inside;
}
