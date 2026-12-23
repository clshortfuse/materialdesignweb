import { assert } from '@esm-bundle/chai';

import '../../loaders/theme.js';
import Grid from '../../components/Grid.js';
import { html, makeFromConstructor, makeFromString, makeFromTagName } from '../utils.js';

beforeEach(() => document.body.replaceChildren());

describe('mdw-grid', () => {
  it('can be created with document.createElement', () => {
    const grid = makeFromTagName('mdw-grid');
    assert.equal(grid.tagName.toLowerCase(), 'mdw-grid');
  });

  it('can be created with new ()', () => {
    const grid = makeFromConstructor(Grid);
    assert.equal(grid.tagName.toLowerCase(), 'mdw-grid');
  });

  it('can be created with fragment', () => {
    const grid = makeFromString('<mdw-grid>');
    assert.equal(grid.tagName.toLowerCase(), 'mdw-grid');
  });

  it('should slot content', () => {
    const grid = html`<mdw-grid>foo</mdw-grid>`;
    assert.equal(grid.textContent, 'foo');
  });

  describe('layout', () => {
    it('default grid', () => {
      const element = html`<mdw-grid>foo</mdw-grid>`;
      const { display } = window.getComputedStyle(element);
      assert.equal(display, 'grid');
    });

    it('uses 4 columns at compact (<600px)', () => {
      const element = html`<mdw-grid style="width:360px"><span>foo</span></mdw-grid>`;
      const { firstElementChild: fooElement } = element;
      const { gridColumnStart, gridColumnEnd } = window.getComputedStyle(fooElement);
      assert.equal(gridColumnStart, 'auto');
      assert.equal(gridColumnEnd, 'span 4');
    });

    it('uses 8 columns at medium (600–839px) and expanded (840–1199px)', () => {
      const medium = html`<mdw-grid style="width:600px"><span>foo</span></mdw-grid>`;
      assert.equal(window.getComputedStyle(medium.firstElementChild).gridColumnEnd, 'span 8');

      const expanded = html`<mdw-grid style="width:960px"><span>foo</span></mdw-grid>`;
      assert.equal(window.getComputedStyle(expanded.firstElementChild).gridColumnEnd, 'span 8');
    });

    it('uses 12 columns at large (>=1200px)', () => {
      const element = html`<mdw-grid style="width:1200px"><span>foo</span></mdw-grid>`;
      const { firstElementChild: fooElement } = element;
      const { gridColumnStart, gridColumnEnd } = window.getComputedStyle(fooElement);
      assert.equal(gridColumnStart, 'auto');
      assert.equal(gridColumnEnd, 'span 12');
    });

    it('honors responsive col-span-4, col-span-8, and col-span-12 attributes', () => {
      const compact = html`<mdw-grid style="width:360px"><span col-span-4="2" col-span-8="4" col-span-12="3">a</span></mdw-grid>`;
      assert.equal(window.getComputedStyle(compact.firstElementChild).gridColumnEnd, 'span 2');

      const expanded = html`<mdw-grid style="width:960px"><span col-span-4="2" col-span-8="4" col-span-12="3">a</span></mdw-grid>`;
      assert.equal(window.getComputedStyle(expanded.firstElementChild).gridColumnEnd, 'span 4');

      const large = html`<mdw-grid style="width:1200px"><span col-span-4="2" col-span-8="4" col-span-12="3">a</span></mdw-grid>`;
      assert.equal(window.getComputedStyle(large.firstElementChild).gridColumnEnd, 'span 3');
    });

    it('honors explicit columns attribute over container width', () => {
      const element = html`<mdw-grid columns="6" style="width:360px"><span col-span="3">a</span><span>b</span></mdw-grid>`;
      assert.equal(window.getComputedStyle(element.children[0]).gridColumnEnd, 'span 3');
      assert.equal(window.getComputedStyle(element.children[1]).gridColumnEnd, 'span 6');
    });

    it('does not leak explicit columns to nested mdw-grid', () => {
      const outer = html`<mdw-grid columns="6" style="width:960px"><mdw-grid col-span="6" style="width:360px"><span>inner</span></mdw-grid></mdw-grid>`;
      const innerSpan = outer.querySelector('span');
      assert.equal(window.getComputedStyle(innerSpan).gridColumnEnd, 'span 4');
    });

    it('inherits gap on the inner grid slot', () => {
      const element = html`<mdw-grid gap="24" style="width:600px"><div col-span="4">a</div><div col-span="4">b</div></mdw-grid>`;
      const firstRect = element.children[0].getBoundingClientRect();
      const secondRect = element.children[1].getBoundingClientRect();
      assert.closeTo(secondRect.left - firstRect.right, 24, 0.5);
    });
  });

  describe('theming', () => {
    it('[ink=primary]', () => {
      const element = html`<mdw-grid ink=primary>foo</mdw-grid>`;
      const { color } = window.getComputedStyle(element);
      assert.equal(color, 'rgb(103, 80, 164)');
    });

    it('[color=primary]', () => {
      const element = html`<mdw-grid color=primary>foo</mdw-grid>`;
      const { color, backgroundColor } = window.getComputedStyle(element);
      assert.equal(color, 'rgb(255, 255, 255)');
      assert.equal(backgroundColor, 'rgb(103, 80, 164)');
    });
  });
});
