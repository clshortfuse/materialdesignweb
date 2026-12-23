#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const root = path.resolve(new URL('..', import.meta.url).pathname);
const requiredFiles = [
  'api/css.css-data.json',
  'api/custom-elements.json',
  'api/html.html-data.json',
  'dist/CustomElement.min.js',
  'dist/index.min.js',
  'types/index.d.ts',
];

const errors = [];
for (const relativePath of requiredFiles) {
  const filePath = path.join(root, relativePath);
  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    errors.push(`missing generated package artifact ${relativePath}`);
  }
}

const packageJSON = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const filesAllowlist = (packageJSON.files || []).map((entry) => entry.replace(/^\.\//, ''));
/** @param {string} target */
function isIncludedInFiles(target) {
  const normalized = target.replace(/^\.\//, '');
  return filesAllowlist.some((pattern) => {
    if (pattern === normalized) return true;
    if (pattern.endsWith('/*')) {
      return normalized.startsWith(pattern.slice(0, -1));
    }
    if (pattern.endsWith('/')) {
      return normalized.startsWith(pattern);
    }
    return false;
  });
}

for (const [exportName, conditions] of Object.entries(packageJSON.exports || {})) {
  for (const [condition, target] of Object.entries(conditions)) {
    if (typeof target !== 'string' || target.includes('*')) continue;
    const targetPath = path.join(root, target);
    if (!fs.existsSync(targetPath)) {
      errors.push(`package export ${exportName}.${condition} targets missing ${target}`);
    }
    if (filesAllowlist.length && !isIncludedInFiles(target)) {
      errors.push(`package export ${exportName}.${condition} target ${target} is missing from package.json "files"`);
    }
  }
}

if (errors.length) {
  for (const error of errors) {
    process.stderr.write(`- ${error}\n`);
  }
  process.exitCode = 1;
} else {
  process.stdout.write('Generated package artifacts are complete.\n');
}
