import { assert } from '@esm-bundle/chai';

import '../../loaders/theme.js';
import Input from '../../components/Input.js';
import '../../components/Listbox.js';
import '../../components/ListOption.js';
import CustomElement from '../../core/CustomElement.js';
import { SAFARI_VERSION } from '../../core/dom.js';
import { axTree, iterateMeaningfulAXNodes } from '../plugins/axTree.js';
import { html, makeFromConstructor, makeFromString, makeFromTagName, sendKeypress, typeKeys } from '../utils.js';

beforeEach(() => document.body.replaceChildren());

/** @param {number} ms */
function wait(ms = 0) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * @param {ReturnType<typeof axTree>} treePromise
 * @param {string} role
 * @return {Promise<import('playwright').AccessibilitySnapshot | null>}
 */
async function findAxRole(treePromise, role) {
  const tree = await treePromise;
  for (const node of iterateMeaningfulAXNodes(tree)) {
    if (node.role === role) return node;
  }
  return null;
}

/**
 * @param {ReturnType<typeof axTree>} treePromise
 * @param {string} role
 * @param {string} name
 * @return {Promise<import('playwright').AccessibilitySnapshot | null>}
 */
async function findAxRoleByName(treePromise, role, name) {
  const tree = await treePromise;
  for (const node of iterateMeaningfulAXNodes(tree)) {
    if (node.role === role && node.name === name) return node;
  }
  return null;
}

/**
 * @param {string} selector
 * @param {string} label
 * @return {Promise<void>}
 */
async function logAxTree(selector, label) {
  const tree = await axTree({ selector });
  console.log(label, JSON.stringify(tree, null, 2));
}

/**
 * @param {any} context
 * @return {boolean}
 */
function skipWebkitA11y(context) {
  if (Number.isNaN(SAFARI_VERSION)) return false;
  context.skip();
  return true;
}

describe('mdw-input', () => {
  it('can be created with document.createElement', () => {
    const element = makeFromTagName('mdw-input');
    assert.equal(element.tagName.toLowerCase(), 'mdw-input');
  });

  it('can be created with new ()', () => {
    const element = makeFromConstructor(Input);
    assert.equal(element.tagName.toLowerCase(), 'mdw-input');
  });

  it('can be created with fragment', () => {
    const element = makeFromString('<mdw-input></mdw-input>');
    assert.equal(element.tagName.toLowerCase(), 'mdw-input');
  });

  it('opens listbox with Alt+ArrowDown', async () => {
    /** @type {HTMLInputElement} */
    const element = html`
      <mdw-input outlined label="State">
        <mdw-listbox>
          <mdw-list-option value="AL">Alabama</mdw-list-option>
          <mdw-list-option value="AK">Alaska</mdw-list-option>
          <mdw-list-option value="CA">California</mdw-list-option>
        </mdw-listbox>
      </mdw-input>
    `;
    await wait();
    element.focus();
    await sendKeypress('Alt+ArrowDown');
    await wait();
    const popup = document.querySelector('mdw-popup');
    assert.exists(popup);
    assert.exists(popup.querySelector('mdw-listbox'));
    assert.isNull(element.querySelector('mdw-listbox'));
  });

  it('selects listbox option via keyboard', async () => {
    /** @type {HTMLInputElement} */
    const element = html`
      <mdw-input outlined label="State">
        <mdw-listbox>
          <mdw-list-option value="AL">Alabama</mdw-list-option>
          <mdw-list-option value="AK">Alaska</mdw-list-option>
        </mdw-listbox>
      </mdw-input>
    `;
    await wait();
    element.focus();
    await sendKeypress('Alt+ArrowDown');
    await wait();

    await sendKeypress('ArrowDown');
    await sendKeypress('ArrowDown');
    await sendKeypress('Enter');
    await wait();

    assert.isNull(document.querySelector('mdw-popup'));
    assert.exists(element.querySelector('mdw-listbox'));
    assert.equal(element.value, 'AK');
  });

  it('changes select-one options without diffing DOM element state', async () => {
    /** @type {HTMLInputElement} */
    const element = html`
      <mdw-input label="Client" type="select-one">
        <mdw-listbox>
          <mdw-list-option value="alpha">Alpha</mdw-list-option>
          <mdw-list-option value="beta">Beta</mdw-list-option>
        </mdw-listbox>
      </mdw-input>
    `;
    await wait();
    const listbox = element.querySelector('mdw-listbox');
    const [alpha, beta] = listbox.querySelectorAll('mdw-list-option');
    let inputEvents = 0;
    let changeEvents = 0;
    listbox.addEventListener('input', () => { inputEvents += 1; });
    element.addEventListener('change', () => { changeEvents += 1; });

    element.focus();
    await sendKeypress('Alt+ArrowDown');
    await wait();
    beta.click();
    await wait();
    assert.equal(element.value, 'beta');

    await sendKeypress('Alt+ArrowDown');
    await wait();
    alpha.click();
    await wait();

    assert.equal(element.value, 'alpha');
    assert.equal(inputEvents, 2);
    assert.equal(changeEvents, 2);
  });

  it('preserves select-one option value instead of overwriting with display label on control events or attribute changes', async () => {
    /** @type {HTMLFormElement} */
    const form = html`
      <form>
        <mdw-input name="client" label="Client" type="select-one" value="alpha">
          <mdw-listbox>
            <mdw-list-option value="alpha">Alpha Corp</mdw-list-option>
            <mdw-list-option value="beta">Beta LLC</mdw-list-option>
          </mdw-listbox>
        </mdw-input>
      </form>
    `;
    await wait();
    /** @type {InstanceType<Input>} */
    const element = form.querySelector('mdw-input');
    const control = /** @type {HTMLInputElement} */ (element.refs.control);

    assert.equal(element.value, 'alpha');
    assert.equal(control.value, 'Alpha Corp');
    assert.equal(new FormData(form).get('client'), 'alpha');

    // Control input/change events must not overwrite select-one value with display label
    control.dispatchEvent(new InputEvent('input', { bubbles: true }));
    control.dispatchEvent(new Event('input', { bubbles: true }));
    control.dispatchEvent(new Event('change', { bubbles: true }));
    assert.equal(element.value, 'alpha');
    assert.equal(control.value, 'Alpha Corp');
    assert.equal(new FormData(form).get('client'), 'alpha');

    // Attribute changes that invoke onValueChangingContentAttribute must preserve option value
    element.setAttribute('min', '0');
    assert.equal(element.value, 'alpha');
    assert.equal(control.value, 'Alpha Corp');

    // Programmatic update and clear/reset keep control label synced with option value
    element.value = 'beta';
    assert.equal(element.value, 'beta');
    assert.equal(control.value, 'Beta LLC');
    assert.equal(new FormData(form).get('client'), 'beta');

    element.value = '';
    assert.equal(element.value, '');
    assert.equal(control.value, '');

    form.reset();
    assert.equal(element.value, 'alpha');
    assert.equal(control.value, 'Alpha Corp');
    assert.equal(new FormData(form).get('client'), 'alpha');
  });

  it('populates select-one label regardless of value/type attribute order', async () => {
    /** @type {InstanceType<Input>} */
    const element = html`
      <mdw-input value="beta" type="select-one" label="Client">
        <mdw-listbox>
          <mdw-list-option value="alpha">Alpha Corp</mdw-list-option>
          <mdw-list-option value="beta">Beta LLC</mdw-list-option>
        </mdw-listbox>
      </mdw-input>
    `;
    await wait();
    assert.equal(element.value, 'beta');
    assert.equal(/** @type {HTMLInputElement} */ (element.refs.control).value, 'Beta LLC');
  });

  it('selects first navigated option with Enter', async () => {
    /** @type {HTMLInputElement} */
    const element = html`
      <mdw-input outlined label="State">
        <mdw-listbox>
          <mdw-list-option value="AL">Alabama</mdw-list-option>
          <mdw-list-option value="AK">Alaska</mdw-list-option>
          <mdw-list-option value="CA">California</mdw-list-option>
        </mdw-listbox>
      </mdw-input>
    `;
    await wait();
    element.focus();
    await sendKeypress('Alt+ArrowDown');
    await wait();

    await sendKeypress('ArrowDown');
    await sendKeypress('Enter');
    await wait();
    assert.equal(element.value, 'AL');
  });

  it('closes listbox on Escape without changing value', async () => {
    /** @type {HTMLInputElement} */

    const element = html`
      <mdw-input outlined label="State">
        <mdw-listbox>
          <mdw-list-option value="AL">Alabama</mdw-list-option>
          <mdw-list-option value="AK">Alaska</mdw-list-option>
        </mdw-listbox>
      </mdw-input>
    `;
    await wait();
    element.focus();
    await sendKeypress('Alt+ArrowDown');
    await wait();

    await sendKeypress('ArrowDown');
    await sendKeypress('ArrowDown');
    await sendKeypress('Enter');
    await wait();

    assert.equal(element.value, 'AK');

    await sendKeypress('Alt+ArrowDown');
    await wait();
    await sendKeypress('ArrowUp');
    await sendKeypress('Escape');
    await wait();

    assert.isNull(document.querySelector('mdw-popup'));
    assert.exists(element.querySelector('mdw-listbox'));
    assert.equal(element.value, 'AK');
  });

  it('filters listbox options with autocompleteList', async () => {
    const element = html`
      <mdw-input outlined label="State" autocomplete-list="list">
        <mdw-listbox>
          <mdw-list-option value="AL">Alabama</mdw-list-option>
          <mdw-list-option value="AK">Alaska</mdw-list-option>
          <mdw-list-option value="CA">California</mdw-list-option>
        </mdw-listbox>
      </mdw-input>
    `;
    await wait();
    element.focus();
    await typeKeys('a');
    await wait();

    const listbox = /** @type {HTMLElement} */ (document.querySelector('mdw-listbox'));
    const [al, ak, ca] = /** @type {HTMLElement[]} */ ([...listbox.querySelectorAll('mdw-list-option')]);
    assert.isFalse(al.hidden);
    assert.isFalse(ak.hidden);
    assert.isTrue(ca.hidden);
  });

  it('a11y: reports expanded combobox when listbox opens', async function () {
    if (skipWebkitA11y(this)) return;

    /** @type {HTMLInputElement} */
    const element = html`
      <mdw-input outlined label="State">
        <mdw-listbox>
          <mdw-list-option value="AL">Alabama</mdw-list-option>
          <mdw-list-option value="AK">Alaska</mdw-list-option>
          <mdw-list-option value="CA">California</mdw-list-option>
        </mdw-listbox>
      </mdw-input>
    `;
    await wait();
    element.focus();
    await sendKeypress('Alt+ArrowDown');
    await wait();
    const combobox = await findAxRole(axTree({ selector: element.tagName }), 'combobox');
    assert.exists(combobox);
    assert.equal(combobox.expanded, true);
  });

  it('a11y: sets combobox ARIA attributes when listbox is present', async function () {
    if (skipWebkitA11y(this)) return;

    const element = html`
      <mdw-input outlined label="State" autocomplete-list="list">
        <mdw-listbox>
          <mdw-list-option value="AL">Alabama</mdw-list-option>
          <mdw-list-option value="AK">Alaska</mdw-list-option>
          <mdw-list-option value="CA">California</mdw-list-option>
        </mdw-listbox>
      </mdw-input>
    `;
    await wait();
    element.focus();
    const closedTree = await axTree({ selector: element.tagName });
    const closedCombobox = [...iterateMeaningfulAXNodes(closedTree)]
      .find((node) => node.role === 'combobox');
    assert.exists(closedCombobox);
    assert.notEqual(closedCombobox.expanded, true);

    await sendKeypress('Alt+ArrowDown');
    await wait();

    const openTree = await axTree({ selector: element.tagName });
    const openCombobox = [...iterateMeaningfulAXNodes(openTree)]
      .find((node) => node.role === 'combobox');
    const axListbox = [...iterateMeaningfulAXNodes(openTree)]
      .find((node) => node.role === 'listbox');
    assert.exists(openCombobox);
    assert.equal(openCombobox.expanded, true);
    assert.exists(axListbox);
  });

  it('a11y: exposes listbox options in the a11y tree', async function () {
    if (skipWebkitA11y(this)) return;

    /** @type {HTMLInputElement} */
    const element = html`
      <mdw-input outlined label="State">
        <mdw-listbox>
          <mdw-list-option value="AL">Alabama</mdw-list-option>
          <mdw-list-option value="AK">Alaska</mdw-list-option>
          <mdw-list-option value="CA">California</mdw-list-option>
        </mdw-listbox>
      </mdw-input>
    `;
    await wait();
    element.focus();
    await sendKeypress('Alt+ArrowDown');
    await wait();

    await sendKeypress('ArrowDown');
    await wait();

    await logAxTree(element.tagName, 'ax:mdw-input:listbox-open');
    const tree = await axTree({ selector: element.tagName });
    const axListboxes = [...iterateMeaningfulAXNodes(tree)]
      .filter((node) => node.role === 'listbox');
    assert.equal(axListboxes.length, 1);
    const [axListbox] = axListboxes;
    const options = (axListbox.children ?? [])
      .filter((node) => node.role === 'option')
      .map((node) => node.name);

    assert.equal(options.length, 1);
    assert.isNotEmpty(options[0]);
  });

  it('a11y: reports aria-setsize/aria-posinset for the virtual listbox option', async function () {
    if (skipWebkitA11y(this)) return;

    // Playwright accessibility snapshots do not surface setSize/posInSet reliably across engines.
    // Assert when present; otherwise log and keep the rest of the test coverage.
    const element = html`
      <mdw-input outlined label="State">
        <mdw-listbox>
          <mdw-list-option value="AL">Alabama</mdw-list-option>
          <mdw-list-option value="AK">Alaska</mdw-list-option>
          <mdw-list-option value="CA">California</mdw-list-option>
        </mdw-listbox>
      </mdw-input>
    `;
    await wait();
    element.focus();
    await sendKeypress('Alt+ArrowDown');
    await wait();

    await sendKeypress('ArrowDown');
    await sendKeypress('ArrowDown');
    await wait();

    await logAxTree(element.tagName, 'ax:mdw-input:listbox-navigate');
    const tree = await axTree({ selector: element.tagName });
    const axListboxes = [...iterateMeaningfulAXNodes(tree)]
      .filter((node) => node.role === 'listbox');
    assert.equal(axListboxes.length, 1);
    const [axListbox] = axListboxes;
    const [axOption] = (axListbox.children ?? [])
      .filter((node) => node.role === 'option');
    assert.exists(axOption);
    assert.equal(axOption.name, 'Alaska');
    if (!('setSize' in axOption) || !('posInSet' in axOption)) {
      console.log('ax:virtual-option-setsize-posinset-missing', axOption);
      // Skip: axTree snapshot for this engine does not expose setSize/posInSet.
      this.skip();
    } else {
      assert.equal(axOption.setSize, 3);
      assert.equal(axOption.posInSet, 2);
    }
  });

  it('keeps floating label populated for empty date and time input types', async () => {
    const types = ['date', 'datetime-local', 'time', 'month', 'week'];

    for (const variant of ['outlined', 'filled']) {
      for (const type of types) {
        const element = variant === 'outlined'
          ? html`<mdw-input outlined label="Schedule" type="${type}"></mdw-input>`
          : html`<mdw-input filled label="Schedule" type="${type}"></mdw-input>`;
        await wait();

        assert.isTrue(element.refs.labelText.hasAttribute('populated'), `${variant} ${type} labelText`);
        assert.isTrue(element.refs.shape.hasAttribute('populated'), `${variant} ${type} shape`);
        if (variant === 'outlined') {
          assert.isTrue(element.refs.gap.hasAttribute('populated'), `${variant} ${type} gap`);
        }
      }
    }

    const textInput = html`<mdw-input outlined label="Name" type="text"></mdw-input>`;
    await wait();
    assert.isFalse(textInput.refs.labelText.hasAttribute('populated'));
    assert.isFalse(textInput.refs.shape.hasAttribute('populated'));
    assert.isFalse(textInput.refs.gap.hasAttribute('populated'));

    textInput.type = 'date';
    await wait();
    assert.isTrue(textInput.refs.labelText.hasAttribute('populated'));
    assert.isTrue(textInput.refs.shape.hasAttribute('populated'));
    assert.isTrue(textInput.refs.gap.hasAttribute('populated'));

    textInput.type = 'text';
    await wait();
    assert.isFalse(textInput.refs.labelText.hasAttribute('populated'));
    assert.isFalse(textInput.refs.shape.hasAttribute('populated'));
    assert.isFalse(textInput.refs.gap.hasAttribute('populated'));
  });

  it('shows explicit error text, errored state, and aria-invalid immediately without blur', async () => {
    const element = html`<mdw-input outlined label="VIN" error="Invalid VIN" supporting="17 chars"></mdw-input>`;
    await wait();

    assert.isTrue(element.erroredState);
    assert.equal(element.refs.control.getAttribute('aria-invalid'), 'true');
    assert.isTrue(element.refs.supporting.hasAttribute('errored'));
    assert.isTrue(element.refs.labelText.hasAttribute('errored'));
    assert.equal(element.refs.supportingText.textContent, 'Invalid VIN');

    element.error = null;
    await wait();

    assert.isFalse(element.erroredState);
    assert.isNull(element.refs.control.getAttribute('aria-invalid'));
    assert.isFalse(element.refs.supporting.hasAttribute('errored'));
    assert.equal(element.refs.supportingText.textContent, '17 chars');
  });

  it('shows native validation errors on reportValidity/blur, updates live on input, and clears on reset', async () => {
    const form = html`
      <form>
        <mdw-input outlined name="code" label="Code" required minlength="4" supporting="Min 4 chars"></mdw-input>
      </form>
    `;
    const element = form.querySelector('mdw-input');
    const control = element.refs.control;
    await wait();

    // Untouched invalid input does not show error state yet
    assert.isFalse(element.erroredState);
    assert.isNull(control.getAttribute('aria-invalid'));

    // reportValidity() reveals error state and message
    assert.isFalse(element.reportValidity());
    await wait();
    assert.isTrue(element.erroredState);
    assert.equal(control.getAttribute('aria-invalid'), 'true');
    assert.isNotEmpty(element.refs.supportingText.textContent);

    // Typing a valid value clears error live
    control.value = 'ABCD';
    control.dispatchEvent(new Event('input', { bubbles: true }));
    await wait();
    assert.isFalse(element.erroredState);
    assert.isNull(control.getAttribute('aria-invalid'));
    assert.equal(element.refs.supportingText.textContent, 'Min 4 chars');

    // Clearing the required input re-enables error live
    control.value = '';
    control.dispatchEvent(new Event('input', { bubbles: true }));
    await wait();
    assert.isTrue(element.erroredState);
    assert.equal(control.getAttribute('aria-invalid'), 'true');

    // Form reset clears user-interacted error state
    form.reset();
    await wait();
    assert.isFalse(element.erroredState);
    assert.isNull(control.getAttribute('aria-invalid'));
  });

  it('shows opt-in character counter using maxlength when set', async () => {
    const withoutCounter = html`<mdw-input outlined label="State" maxlength="17"></mdw-input>`;
    await wait();
    assert.isNull(withoutCounter.shadowRoot.getElementById('counter'));
    assert.isNull(withoutCounter.shadowRoot.getElementById('supporting'));

    const withMax = html`<mdw-input outlined label="VIN" maxlength="17" supporting="17 chars" counter></mdw-input>`;
    await wait();
    assert.equal(withMax.refs.supportingText.textContent, '17 chars');
    assert.equal(withMax.refs.counter.textContent, '0/17');

    withMax.refs.control.value = '1HGCM';
    withMax.refs.control.dispatchEvent(new Event('input', { bubbles: true }));
    await wait();
    assert.equal(withMax.refs.counter.textContent, '5/17');

    const withoutMax = html`<mdw-input outlined label="Note" counter></mdw-input>`;
    await wait();
    assert.equal(withoutMax.refs.counter.textContent, '0');
    withoutMax.refs.control.value = 'hello';
    withoutMax.refs.control.dispatchEvent(new Event('input', { bubbles: true }));
    await wait();
    assert.equal(withoutMax.refs.counter.textContent, '5');
  });

  it('detaches an open select-one mdw-input via mdw-if without throwing NotFoundError', async () => {
    const tag = 'test-input-mdw-if-detach';
    if (!customElements.get(tag)) {
      CustomElement
        .extend()
        .observe({
          show: { type: 'boolean', value: true },
        })
        .html`
          <mdw-input id="input" mdw-if={show} type="select-one" label="Vehicle">
            <mdw-listbox>
              <mdw-list-option value="1">Van</mdw-list-option>
              <mdw-list-option value="2">Sedan</mdw-list-option>
            </mdw-listbox>
          </mdw-input>
        `
        .register(tag);
    }

    const host = html`<${tag}></${tag}>`;
    await wait();

    const input = host.shadowRoot.getElementById('input');
    input.showListbox();
    input.refs.control.focus();
    await wait();

    assert.isTrue(input.nextElementSibling?.localName === 'mdw-popup');

    // Flipping mdw-if false removes focused input whose blur listener removes sharedPopup (its nextSibling)
    host.show = false;
    await wait();

    assert.isNull(host.shadowRoot.querySelector('mdw-input'));
    assert.isNull(host.shadowRoot.querySelector('mdw-popup'));

    // Re-showing restores the input cleanly
    host.show = true;
    await wait();
    assert.isNotNull(host.shadowRoot.querySelector('mdw-input'));
  });

  it('syncs select-one label when mdw-for populates options asynchronously', async () => {
    const tag = 'test-input-async-select-options';
    if (!customElements.get(tag)) {
      CustomElement
        .extend()
        .observe({
          items: { type: 'array', value: [] },
        })
        .html`
          <mdw-input id="input" type="select-one" label="Vehicle" value="3">
            <mdw-listbox id="listbox">
              <mdw-list-option mdw-for="{item of items}" value={item.id}>{item.name}</mdw-list-option>
            </mdw-listbox>
          </mdw-input>
        `
        .register(tag);
    }

    const host = html`<${tag}></${tag}>`;
    await wait();

    const input = host.shadowRoot.getElementById('input');
    const listbox = host.shadowRoot.getElementById('listbox');
    assert.equal(input.value, '3');
    assert.equal(input._listboxSize, 0);

    // Populate options asynchronously without re-setting input.value
    host.items = [
      { id: '1', name: 'Van' },
      { id: '3', name: 'Truck' },
    ];
    await wait();

    assert.equal(input.value, '3');
    assert.equal(listbox.value, '3');
    assert.equal(input.refs.control.value, 'Truck');
    assert.equal(input._listboxSize, 2);
  });

  it('syncs multiple chips and selects options when options are appended asynchronously', async () => {
    const input = html`
      <mdw-input type="text" multiple label="Vehicles" value="1,3">
        <mdw-listbox id="listbox"></mdw-listbox>
      </mdw-input>
    `;
    await wait();

    const listbox = input.querySelector('#listbox');
    const chipTexts = () => [...input.refs.chips.children].map((chip) => chip.textContent);
    assert.deepEqual(chipTexts(), ['1', '3']);

    const van = document.createElement('mdw-list-option');
    van.setAttribute('value', '1');
    van.textContent = 'Van';
    const truck = document.createElement('mdw-list-option');
    truck.setAttribute('value', '3');
    truck.textContent = 'Truck';
    listbox.append(van, truck);
    await wait();

    assert.deepEqual(chipTexts(), ['Van', 'Truck']);
    assert.isTrue(van.selected);
    assert.isTrue(truck.selected);
    assert.equal(input._listboxSize, 2);
  });

  it('updates select-one label on in-place option label, text, and value mutations', async () => {
    const input = html`
      <mdw-input type="select-one" label="Vehicle" value="3">
        <mdw-listbox>
          <mdw-list-option id="opt-1" value="1">Van</mdw-list-option>
          <mdw-list-option id="opt-3" value="3">Truck</mdw-list-option>
        </mdw-listbox>
      </mdw-input>
    `;
    await wait();

    const opt1 = input.querySelector('#opt-1');
    const opt3 = input.querySelector('#opt-3');
    assert.equal(input.refs.control.value, 'Truck');

    opt3.label = 'Box Truck';
    await wait();
    assert.equal(input.refs.control.value, 'Box Truck');

    opt3.removeAttribute('label');
    opt3.setAttribute('text', 'Flatbed');
    await wait();
    assert.equal(input.refs.control.value, 'Flatbed');

    opt3.setAttribute('value', '9');
    opt1.setAttribute('value', '3');
    await wait();
    assert.equal(input.refs.control.value, 'Van');
  });

  it('closes empty listbox cleanly on click and unbinds listeners when listbox is removed', async () => {
    const input = html`
      <mdw-input type="select-one" label="Vehicle">
        <mdw-listbox id="listbox"></mdw-listbox>
      </mdw-input>
    `;
    await wait();

    const listbox = input.querySelector('#listbox');
    input.showListbox();
    await wait();
    assert.isTrue(input._expanded);

    // Clicking empty listbox should invoke onListboxClick (not onListboxChange which throws on missing option)
    listbox.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await wait();
    assert.isFalse(input._expanded);

    // Detach listbox and confirm all 3 listeners were removed
    listbox.remove();
    await wait();

    const opt = document.createElement('mdw-list-option');
    opt.setAttribute('value', '1');
    opt.textContent = 'Van';
    listbox.append(opt);
    listbox.dispatchEvent(new Event('mdw-listbox:optionschange'));
    listbox.dispatchEvent(new Event('change'));
    listbox.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await wait();

    assert.equal(input.value, '');
    assert.equal(input.refs.control.value, '');
    assert.equal(input._listboxSize, 0);
  });
});
