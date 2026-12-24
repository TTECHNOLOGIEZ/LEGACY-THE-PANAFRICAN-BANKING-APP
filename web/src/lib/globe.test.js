import test from 'node:test';
import assert from 'node:assert/strict';
import { LAND } from './land.js';
import { decodeLand, greatCircle, inAfrica, rotate, toLonLat, toVector, turn } from './globe.js';

const near = (a, b) => a.forEach((v, i) => assert.ok(Math.abs(v - b[i]) < 1e-9, `${a} is not ${b}`));
const ACCRA = [-0.19, 5.56];
const NAIROBI = [36.82, -1.29];

test('the viewed point faces the reader', () => {
  for (const at of [ACCRA, NAIROBI, [-74, 40.71]]) near(rotate(toVector(at), at), [0, 0, 1]);
});
test('vectors convert back to coordinates', () => near(toLonLat(toVector(NAIROBI)), NAIROBI));
test('turns take the short way round', () => {
  assert.equal(turn(170, -170), 20);
  assert.equal(turn(-170, 170), -20);
  assert.equal(turn(10, 40), 30);
});
test('routes start and end on the surface and rise between', () => {
  const path = greatCircle(ACCRA, NAIROBI, 20);
  near(path[0], toVector(ACCRA));
  near(path[20], toVector(NAIROBI));
  assert.ok(Math.hypot(...path[10]) > 1.05);
});
test('the land mask is intact and Africa is lit', () => {
  assert.equal(LAND.length, 1296);
  const cells = decodeLand(LAND);
  assert.ok(cells.length > 1200 && cells.length < 2412);
  assert.ok(cells.filter(inAfrica).length > 300);
  for (const at of [ACCRA, NAIROBI, [28.05, -26.2]]) assert.ok(inAfrica(at));
  for (const at of [[-0.12, 51.5], [46.7, 24.7], [-74, 40.71]]) assert.ok(!inAfrica(at));
});
