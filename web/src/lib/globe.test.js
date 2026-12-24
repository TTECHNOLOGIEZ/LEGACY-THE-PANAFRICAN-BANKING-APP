import test from 'node:test';
import assert from 'node:assert/strict';
import { LAND_ROWS } from './landmask.js';
import { ORIGIN, PLACES, isLand, isAfrica, toVector, rotate, routePoint, facing, landDots } from './globe.js';
import { SANDBOX_RATES } from './money.js';

const near = (a, b, tolerance = 1e-9) => a.forEach((v, i) => assert.ok(Math.abs(v - b[i]) < tolerance, `${a} vs ${b}`));

test('the land mask is complete', () => {
  assert.equal(LAND_ROWS.length, 56);
  assert.ok(LAND_ROWS.every((row) => /^[0-9a-f]{36}$/.test(row)));
});

test('known land and ocean land in the right cells', () => {
  for (const [lat, lon] of [[7.9, -1], [9, 8], [0, 37], [40, -100], [-25, 135]]) assert.ok(isLand(lat, lon), `${lat},${lon}`);
  for (const [lat, lon] of [[0, -30], [30, -45], [-30, 80], [0, -150]]) assert.ok(!isLand(lat, lon), `${lat},${lon}`);
});

test('Africa is highlighted without its neighbours', () => {
  for (const code of ['GHS', 'NGN', 'KES', 'ZAR']) assert.ok(isAfrica(PLACES[code].lat, PLACES[code].lon), code);
  for (const code of ['GBP', 'EUR', 'AED', 'CAD', 'JPY']) assert.ok(!isAfrica(PLACES[code].lat, PLACES[code].lon), code);
});

test('every quotable currency has a place on the globe', () => {
  assert.deepEqual(Object.keys(PLACES).sort(), Object.keys(SANDBOX_RATES).sort());
});

test('rotation brings a place to the front', () => {
  const { lat, lon } = PLACES.GHS;
  near(rotate(toVector(PLACES.GHS), (lon * Math.PI) / 180, (lat * Math.PI) / 180), [0, 0, 1]);
});

test('routes start and end on the surface, and stay visible when faced', () => {
  const a = toVector(ORIGIN);
  for (const place of Object.values(PLACES)) {
    const b = toVector(place);
    near(routePoint(a, b, 0), a);
    near(routePoint(a, b, 1), b);
    const { yaw, pitch } = facing(a, b);
    assert.ok(rotate(b, yaw, pitch)[2] > 0.2, place.city);
  }
});

test('dots stay few enough for low-end phones', () => {
  const count = landDots().length / 4;
  assert.ok(count > 1500 && count < 3500, String(count));
});
