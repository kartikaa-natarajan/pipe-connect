const levels = require('./levels.js');

function solvable({ size, dots }) {
  const pairs = Object.values(dots);
  const all = pairs.flat();
  if (new Set(all).size !== all.length || all.some(i => i < 0 || i >= size * size)) return false;
  const used = new Set(all);

  const neighbours = i => [
    i - size, i + size,
    i % size ? i - 1 : -1,
    i % size < size - 1 ? i + 1 : -1
  ].filter(n => n >= 0 && n < size * size);

  function walk(k, at) {
    for (const n of neighbours(at)) {
      if (n === pairs[k][1]) {
        const last = k === pairs.length - 1;
        if (last ? used.size === size * size : walk(k + 1, pairs[k + 1][0])) return true;
      } else if (!used.has(n)) {
        used.add(n);
        const ok = walk(k, n);
        used.delete(n);
        if (ok) return true;
      }
    }
    return false;
  }
  return walk(0, pairs[0][0]);
}

levels.forEach((level, i) => {
  const ok = solvable(level);
  console.log(`Level ${i + 1}: ${ok ? 'OK' : 'UNSOLVABLE'}`);
  if (!ok) process.exitCode = 1;
});