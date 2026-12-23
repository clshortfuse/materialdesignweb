import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

import { scenarios } from '../scripts/material3-catalog.js';
import { normalizeMasks } from '../scripts/material3-masks.js';

test('comparison catalog has unique, locally available indexed fixtures', async () => {
  const ids = new Set();
  for (const scenario of scenarios) {
    assert.ok(!ids.has(scenario.id), `Duplicate scenario ${scenario.id}`);
    ids.add(scenario.id);
    assert.match(scenario.referenceHash, /^[a-f0-9]{64}$/);
    assert.equal(scenario.referenceWidth, scenario.width * 2);
    assert.equal(scenario.referenceHeight, scenario.height * 2);
    assert.ok(scenario.source.startsWith('https://m3.material.io/components/'));
    const path = new URL(`../demo/material3/components/${scenario.component.toLowerCase()}/${scenario.id}.html`, import.meta.url);
    const html = await readFile(path, 'utf8');
    assert.ok(html.includes(`data-material3-media-id="${scenario.id}"`), scenario.id);
    assert.ok(html.includes(scenario.referenceHash), scenario.id);
    assert.ok(scenario.modules.length > 0 && scenario.tags.length > 0);
    assert.doesNotThrow(() => normalizeMasks(scenario.masks, scenario.width, scenario.height));
    for (const check of scenario.checks) {
      assert.ok(check.selector && Number.isFinite(check.expected) && check.count > 0, scenario.id);
    }
  }
});