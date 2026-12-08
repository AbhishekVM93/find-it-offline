export const grid = 12;

export function signature(pixels) {
  const features = [];
  for (let offset = 0; offset < pixels.length; offset += 4) {
    const [r, g, b] = pixels.subarray(offset, offset + 3);
    features.push((r + g + b) / 765, (r - g) / 255, (b - g) / 255);
  }
  const count = features.length / 3;
  const mean = features.reduce((sum, value, index) => index % 3 === 0 ? sum + value : sum, 0) / count;
  for (let index = 0; index < features.length; index += 3) {
    features[index] -= mean;
  }
  return features;
}

export function similarity(first, second) {
  let difference = 0;
  for (let index = 0; index < first.length; index++) {
    difference += (first[index] - second[index]) ** 2;
  }
  return 1 - Math.sqrt(difference / first.length);
}

export function findMatch(width, height, references, sample) {
  let best = null;
  const shortSide = Math.min(width, height);
  for (const scale of [0.2, 0.28, 0.4, 0.56, 0.7]) {
    const size = Math.round(shortSide * scale);
    const step = Math.max(1, Math.round(size / 4));
    for (let y = 0; y + size <= height; y += step) {
      for (let x = 0; x + size <= width; x += step) {
        const candidate = sample(x, y, size);
        const score = Math.max(...references.map(reference => similarity(reference, candidate)));
        if (!best || score > best.score) best = { x, y, size, score };
      }
    }
  }
  return best;
}
