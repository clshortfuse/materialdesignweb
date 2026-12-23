import { assert } from '@esm-bundle/chai';

import { initializeMaterial3Comparison } from '../../demo/material3/comparison.js';

describe('Material 3 comparison controls', () => {
  let cleanup;

  beforeEach(() => {
    document.body.innerHTML = `
      <nav class="review-controls">
        <button type="button" data-mode="side-by-side" aria-pressed="true">Side by side</button>
        <button type="button" data-mode="overlay" aria-pressed="false">Overlay</button>
        <button type="button" data-mode="recreation" aria-pressed="false">Recreation only</button>
      </nav>
      <section data-material3-comparison data-mode="side-by-side">
        <label class="opacity-control">
          <input type="range" min="0" max="1" value="0.5" step="0.05" />
          <output>50%</output>
        </label>
      </section>
    `;
    cleanup = initializeMaterial3Comparison();
  });

  afterEach(() => {
    cleanup();
    document.body.replaceChildren();
  });

  it('switches modes without treating the comparison section as a control', () => {
    const comparison = document.querySelector('[data-material3-comparison]');
    const buttons = [...document.querySelectorAll('.review-controls button[data-mode]')];

    buttons[1].click();

    assert.strictEqual(comparison.dataset.mode, 'overlay');
    assert.deepEqual(
      buttons.map((button) => button.getAttribute('aria-pressed')),
      ['false', 'true', 'false'],
    );
    assert.notExists(comparison.getAttribute('aria-pressed'));
  });

  it('updates reference opacity and its visible percentage', () => {
    const comparison = document.querySelector('[data-material3-comparison]');
    const input = document.querySelector('.opacity-control input');
    const output = document.querySelector('.opacity-control output');

    input.value = '0.35';
    input.dispatchEvent(new Event('input'));

    assert.strictEqual(comparison.style.getPropertyValue('--reference-opacity'), '0.35');
    assert.strictEqual(output.value, '35%');
  });
});
