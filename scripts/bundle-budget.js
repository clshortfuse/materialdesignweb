#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BUNDLE_FILE = 'dist/index.min.js';

// Calibrated with ~5% headroom above current main (raw ~377k, gzip ~97k, brotli ~79k).
const BUDGET = {
  raw: 400_000,
  gzip: 102_000,
  brotli: 83_000,
};

const bundlePath = path.join(ROOT, BUNDLE_FILE);
if (!fs.existsSync(bundlePath) || !fs.statSync(bundlePath).isFile()) {
  process.stderr.write(`Missing bundle artifact ${BUNDLE_FILE}; run "npm run build" first.\n`);
  process.exit(1);
}

const content = fs.readFileSync(bundlePath);
const sizes = {
  raw: content.length,
  gzip: zlib.gzipSync(content).length,
  brotli: zlib.brotliCompressSync(content).length,
};

process.stdout.write(
  `${BUNDLE_FILE}: `
  + `${sizes.raw}/${BUDGET.raw} raw, `
  + `${sizes.gzip}/${BUDGET.gzip} gzip, `
  + `${sizes.brotli}/${BUDGET.brotli} brotli bytes\n`,
);

const errors = Object.entries(BUDGET)
  .filter(([kind, max]) => sizes[/** @type {keyof typeof sizes} */ (kind)] > max)
  .map(([kind, max]) => `${BUNDLE_FILE}: ${sizes[/** @type {keyof typeof sizes} */ (kind)]} exceeds ${kind} budget ${max}`);

if (errors.length) {
  for (const error of errors) {
    process.stderr.write(`- ${error}\n`);
  }
  process.exitCode = 1;
}
