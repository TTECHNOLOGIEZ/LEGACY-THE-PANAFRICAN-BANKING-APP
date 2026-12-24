// Sphere maths for the LEGACY globe. Pure functions, no canvas and no clock.
import { LAND_ROWS } from './landmask.js';

const RAD = Math.PI / 180;

// One representative city for each currency the sandbox can quote. Quotes always start in USD.
export const ORIGIN = { code: 'USD', city: 'New York', country: 'United States', lat: 40.71, lon: -74.01 };
export const PLACES = {
  GHS: { city: 'Accra', country: 'Ghana', lat: 5.56, lon: -0.19 },
  NGN: { city: 'Lagos', country: 'Nigeria', lat: 6.52, lon: 3.38 },
  KES: { city: 'Nairobi', country: 'Kenya', lat: -1.29, lon: 36.82 },
  ZAR: { city: 'Johannesburg', country: 'South Africa', lat: -26.2, lon: 28.05 },
  GBP: { city: 'London', country: 'United Kingdom', lat: 51.51, lon: -0.13 },
  EUR: { city: 'Frankfurt', country: 'Euro area', lat: 50.11, lon: 8.68 },
  AED: { city: 'Dubai', country: 'United Arab Emirates', lat: 25.2, lon: 55.27 },
  CAD: { city: 'Toronto', country: 'Canada', lat: 43.65, lon: -79.38 },
  JPY: { city: 'Tokyo', country: 'Japan', lat: 35.68, lon: 139.69 },
};

export function isLand(lat, lon) {
  const row = LAND_ROWS[Math.floor((82.5 - lat) / 2.5)];
  if (!row) return false;
  const column = Math.floor((((lon + 180) % 360) + 360) % 360 / 2.5);
  return Boolean((parseInt(row[column >> 2], 16) >> (3 - (column & 3))) & 1);
}

// A coarse outline, enough to decide which land dots belong to the African continent.
const AFRICA = [[-18, 15], [-17, 21], [-10, 29], [-6, 36], [11, 38], [12, 33.5], [20, 31], [25, 32.5], [32.5, 31.5], [35, 28], [37, 22], [43, 12], [51.5, 12.5], [51, 9], [41, -3], [41, -15], [36, -20], [51, -26], [44, -26], [36, -25], [33, -30], [27, -35], [18, -35.5], [11, -18], [12, -7], [8, 1], [9, 4], [3, 6], [-8, 3.500], [-14, 9]];
export function isAfrica(lat, lon) {
  let inside = false;
  for (let i = 0, j = AFRICA.length - 1; i < AFRICA.length; j = i++) {
    const [x1, y1] = AFRICA[i];
    const [x2, y2] = AFRICA[j];
    if ((y1 > lat) !== (y2 > lat) && lon < ((x2 - x1) * (lat - y1)) / (y2 - y1) + x1) inside = !inside;
  }
  return inside;
}

export function toVector({ lat, lon }) {
  const flat = Math.cos(lat * RAD);
  return [flat * Math.sin(lon * RAD), Math.sin(lat * RAD), flat * Math.cos(lon * RAD)];
}

// Turns the sphere so that longitude `yaw` and latitude `pitch` (radians) face the viewer.
export function rotate([x, y, z], yaw, pitch) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  const depth = x * sy + z * cy;
  return [x * cy - z * sy, y * cp - depth * sp, y * sp + depth * cp];
}

export function angleBetween(a, b) {
  return Math.acos(Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])));
}

// Great-circle point at `t`, lifted off the surface so long routes fly higher than short ones.
export function routePoint(a, b, t) {
  const angle = angleBetween(a, b);
  const s = Math.sin(angle) || 1;
  const p = Math.sin((1 - t) * angle) / s;
  const q = Math.sin(t * angle) / s;
  const lift = 1 + (0.05 + 0.32 * (angle / Math.PI)) * Math.sin(Math.PI * t);
  return [(a[0] * p + b[0] * q) * lift, (a[1] * p + b[1] * q) * lift, (a[2] * p + b[2] * q) * lift];
}

// View angles that centre a route, leaning toward the destination.
export function facing(a, b) {
  const [x, y, z] = routePoint(a, b, 0.62);
  return { yaw: Math.atan2(x, z), pitch: Math.min(0.7, Math.max(-0.5, Math.asin(y / Math.hypot(x, y, z)))) };
}

// Evenly spaced land dots as a flat [x, y, z, africa] array.
export function landDots(step = 2.2) {
  const dots = [];
  for (let lat = 82; lat > -57; lat -= step) {
    const count = Math.max(1, Math.round((360 * Math.cos(lat * RAD)) / step));
    for (let i = 0; i < count; i++) {
      const lon = -180 + (360 * (i + 0.5)) / count;
      if (isLand(lat, lon)) dots.push(...toVector({ lat, lon }), isAfrica(lat, lon) ? 1 : 0);
    }
  }
  return new Float32Array(dots);
}
