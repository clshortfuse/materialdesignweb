import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pixelmatch } from '../utils/pixelmatch.js';
import { maskPixels, normalizeMasks } from '../scripts/material3-masks.js';

test('pixelmatch renders both lighter and darker differences', () => {
  const light = new Uint8Array([255, 255, 255, 255]);
  const dark = new Uint8Array([0, 0, 0, 255]);
  for (const [first, second] of [[light, dark], [dark, light]]) {
    const output = new Uint8Array(4);
    assert.equal(pixelmatch(first, second, output, 1, 1, { includeAA: true }), 1);
    assert.deepEqual([...output], [255, 0, 0, 255]);
  }
});

test('exclusion rectangles support both forms and overlap without inflating area', () => {
  const masks = normalizeMasks([
    { x: 0, y: 0, width: 2, height: 1, reason: 'image' },
    { x: 1, y: 0, right: 3, bottom: 1, reason: 'overlap' },
  ], 4, 1);
  const first = new Uint8Array(16).fill(255);
  const second = new Uint8Array(16).fill(0);
  for (let index = 3; index < second.length; index += 4) second[index] = 255;
  const excluded = maskPixels(first, second, 4, 1, masks);
  assert.equal(excluded.reduce((sum, item) => sum + item, 0), 3);
  assert.equal(pixelmatch(first, second, null, 4, 1, { includeAA: true }), 1);
  assert.throws(() => normalizeMasks([{ x: 3, y: 0, width: 2, height: 1, reason: 'outside' }], 4, 1));
  assert.throws(() => normalizeMasks([{ x: 0, y: 0, width: 1, height: 1 }], 4, 1));
});