import test from 'node:test';
import assert from 'node:assert/strict';
import { findMatch, signature, similarity } from './matcher.mjs';

test('global brightness changes preserve the descriptor', () => {
  const pixels = Uint8ClampedArray.of(10, 20, 30, 255, 50, 60, 70, 255);
  const brighter = Uint8ClampedArray.of(30, 40, 50, 255, 70, 80, 90, 255);
  assert.ok(similarity(signature(pixels), signature(brighter)) > 0.999);
});

test('search selects the closest reference across windows and scales', () => {
  const result = findMatch(100, 100, [[0, 0], [0.5, 0.5]], (x, y, size) =>
    x === 25 && y === 30 && size === 20 ? [0.5, 0.5] : [1, 1]
  );
  assert.deepEqual(result, { x: 25, y: 30, size: 20, score: 1 });
});

test('a colorful reference scores higher than a flat background', () => {
  const reference = signature(Uint8ClampedArray.of(255, 0, 0, 255, 0, 0, 255, 255));
  const background = signature(Uint8ClampedArray.of(128, 128, 128, 255, 128, 128, 128, 255));
  assert.ok(similarity(reference, background) < 0.9);
  assert.equal(similarity(reference, reference), 1);
});
