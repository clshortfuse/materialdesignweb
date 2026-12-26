import { createEmptyComment } from './optimizations.js';

/**
 * @template T
 * @typedef {import('./Composition.js').default<T>} Composition
 */

/**
 * @template T
 * @typedef {import('./Composition.js').RenderOptions<T>} RenderOptions
 */

/**
 * @template T
 * @typedef {Object} CompositionAdapterCreateOptions
 * @prop {Comment} anchorNode
 * @prop {(...args:any[]) => HTMLElement} [create]
 * @prop {Composition<T>} composition
 * @prop {RenderOptions<T>} renderOptions
 * @prop {string[]} [parentProps]
 */

/**
 * @typedef {Object} ItemMetadata
 * @prop {Element} element
 * @prop {any} key
 * @prop {Element|Comment} domNode
 * @prop {Function} render
 * @prop {boolean} [hidden]
 * @prop {Comment} [comment]
 */

/**
 * @param {any} node
 * @return {HTMLElement}
 */
function captureFocus(node) {
  return node?.matches?.(':focus') ? node : node?.querySelector?.(':focus');
}

/** @param {HTMLElement} focused */
function restoreFocus(focused) {
  if (focused && focused.isConnected && !focused.matches(':focus')) {
    focused.focus();
  }
}

/** @param {CompositionAdapter<any>} adapter @param {ItemMetadata} metadata */
function cacheMetadata(adapter, metadata) {
  const entries = adapter.metadataCache?.get(metadata.key);
  if (entries) {
    entries.push(metadata);
  } else if (adapter.metadataCache) {
    adapter.metadataCache.set(metadata.key, [metadata]);
  } else {
    adapter.metadataCache = new Map([[metadata.key, [metadata]]]);
  }
}

/** @param {CompositionAdapter<any>} adapter @param {any} key */
function takeCachedMetadata(adapter, key) {
  const entries = adapter.metadataCache?.get(key);
  if (!entries?.length) return null;
  const metadata = entries.shift();
  if (!entries.length) {
    adapter.metadataCache.delete(key);
  }
  return metadata;
}

/**
 *  @param {Element|Comment} node
 *  @param {ChildNode} beforeNode
 *  @param {ParentNode} parentNode
 */
function moveNode(node, beforeNode, parentNode) {
  const focused = captureFocus(node);
  if (beforeNode) {
    beforeNode.before(node);
  } else {
    parentNode.append(node);
  }
  restoreFocus(focused);
}

// @ts-expect-error Bad typings
const hasMoveBefore = typeof Element.prototype.moveBefore === 'function';
/** @type {(node: Element|Comment, beforeNode: ChildNode, parentNode: Node) => void} */
const moveBeforeNode = hasMoveBefore
  ? (node, beforeNode, parentNode) => {
    // @ts-ignore Bad typings
    parentNode.moveBefore(node, beforeNode);
  }
  : moveNode;

/** @template T */
export default class CompositionAdapter {
  /** @param {CompositionAdapterCreateOptions<T>} options */
  constructor(options) {
    this.anchorNode = options.anchorNode;

    /** @type {ItemMetadata[]} */
    this.metadata = [];
    /**
     * Ordered-list of metadata keys
     * Chrome and FireFox optimize arrays for indexOf/includes
     * Safari is faster with WeakMap.get(), but can't use Primitive keys
     * TODO: Add Safari path
     * @type {any[]}
     */
    this.keys = [];

    /**
     * Chrome needs a hint to know we will need a fast path for array by keys.
     */
    this.needsArrayKeyFastPath = false;

    /** @type {Composition<T>} */
    this.composition = options.composition;
    /** @type {RenderOptions<T>} */
    this.renderOptions = options.renderOptions;

    /** @type {Map<any, ItemMetadata[]>} */
    this.metadataCache = null;

    /** @type {Element[]} */
    this.queuedElements = [];
    // this.batching = false;
    /** @type {number|null} */
    this.batchStartIndex = null;
    /** @type {number|null} */
    this.batchEndIndex = null;

    this.parentProps = options.parentProps || [];
  }

  /**
   * @param {Partial<T>} changes
   * @param {T} data
   * @return {import('./Composition.js').RenderDraw<T>}
   */
  render(changes, data) {
    return this.composition.render(changes, data, this.renderOptions);
  }

  startBatch() {
    this.needsArrayKeyFastPath = true;
    // this.batching = true;
  }

  writeBatch() {
    if (!this.queuedElements.length) return;
    /** @type {Comment|Element|Document} */
    const previousSibling = this.metadata[this.batchStartIndex - 1]?.domNode ?? this.anchorNode;
    previousSibling.after(...this.queuedElements);
    this.queuedElements.length = 0;
  }

  stopBatch() {
    this.writeBatch();

    this.needsArrayKeyFastPath = false;
    this.batchStartIndex = null;
    this.batchEndIndex = null;
    if (this.metadataCache) {
      for (const entries of this.metadataCache.values()) {
        for (const { domNode } of entries) {
          domNode.remove();
        }
      }
      this.metadataCache.clear();
    }
  }

  /** @param {number} index */
  moveToEndByIndex(index) {
    const [metadata] = this.metadata.splice(index, 1);
    const { domNode } = metadata;
    this.keys.splice(index, 1);
    const removalContainer = domNode.parentNode;
    if (removalContainer) {
      moveNode(domNode, null, removalContainer);
    }

    // Don't release in case we may need it later
    cacheMetadata(this, metadata);
  }

  /**
   * Worst case scenario
   * @param {number} newIndex expectedIndex
   * @param {*} changes
   * @param {*} data
   * @param {*} key
   * @param {*} change
   * @param {boolean} [skipOnMatch]
   * JSON Merge has no way to express sort change and data change. Best
   * performance is done via invoking render on sort change and another on
   * inner change. Can't skip if mixing change types.
   */
  renderData(newIndex, changes, data, key, change, skipOnMatch) {
    if (newIndex < this.metadata.length) {
      const metadataAtIndex = this.metadata[newIndex];

      // There is an element in this slot

      // Compare if different
      const currentKey = metadataAtIndex.key;
      const sameKey = (currentKey === key);
      const isPartial = (change !== key);

      if (sameKey) {
        // Both reference the same key (correct spot)
        if (isPartial) {
          metadataAtIndex.render(changes, data);
        } else if (skipOnMatch) {
          // Skip overwrite. Presume no change
          // console.warn('same key, no reason to repaint', newIndex);
        } else {
          // console.warn('no skip on match', newIndex);
          metadataAtIndex.render(changes, data);
        }
        return;
      }

      // eslint-disable-next-line no-multi-assign
      const metadataCache = (this.metadataCache ??= new Map());

      // If not same key. Scan key list.
      // Can avoid checking before current index. Will always be after current
      let failedFastPath = false;
      if (this.needsArrayKeyFastPath) {
        // Invoking includes will ensure Chrome generates an internal hash map
        failedFastPath = !this.keys.includes(key);
        this.needsArrayKeyFastPath = false;
      }
      const oldIndex = failedFastPath ? -1 : this.keys.indexOf(key, newIndex + 1);
      if (oldIndex === -1) {
        // New key
        // console.log('new key?', 'should be at', newIndex);
        // Was key removed in this batch?
        if (metadataCache.has(key)) {
          // console.log('inserting removed element', 'at', newIndex);
          // (Optimistic insert)
          // Key was removed and should be here instead
          // If should have been replace, will correct next step
          const previousMetadata = takeCachedMetadata(this, key);
          this.metadata.splice(newIndex, 0, previousMetadata);
          this.keys.splice(newIndex, 0, key);

          moveBeforeNode(previousMetadata.domNode, metadataAtIndex.domNode, metadataAtIndex.domNode.parentNode);
          previousMetadata.render(changes, data);
          return;
        }

        // (Optimistic replace)
        // Brand new key. Cache whatever is in current and replace
        // If should have been insert, will correct itself next step.
        // Allows multiple inserts to batch instead of one-by-one

        // console.log('completely new key', 'removing old. will replace', newIndex);
        cacheMetadata(this, metadataAtIndex);

        // Continue to PUT below
      } else {
        // Key is in the wrong spot (guaranteed to be oldIndex > newIndex)
        // console.warn('Found key for', newIndex, '@', oldIndex);
        // console.warn('swapping', newIndex, '<=>', oldIndex);
        if ((newIndex - oldIndex) === -1) {
          // (Optimistic move-to-end)
          // If element should be one step sooner, move current to end to shift up.
          // If should have been swap, will correct itself next step.
          // console.warn('Moving', newIndex, 'to end instead');
          this.moveToEndByIndex(newIndex);
          return;
        }
        // Swap with other element
        // Arrays should be iterated sequentially.
        // Array can never swap before current index

        // Store what's later in the tree to move here

        const correctMetadata = this.metadata[oldIndex];

        // Swap metadata entries instead of removing/recreating.
        this.metadata[newIndex] = correctMetadata;
        this.metadata[oldIndex] = metadataAtIndex;

        const { domNode: domNodeToRemove } = metadataAtIndex;

        const removalContainer = domNodeToRemove.parentNode;
        const correctNext = correctMetadata.domNode.nextSibling;
        moveBeforeNode(correctMetadata.domNode, domNodeToRemove, removalContainer);
        if (correctNext) {
          moveBeforeNode(domNodeToRemove, correctNext, removalContainer);
        }

        if (!skipOnMatch) {
          // console.warn('no skip on match on swap', newIndex);
          correctMetadata.render(changes, data);
        }

        // Remove posterior

        this.keys[newIndex] = key;
        this.keys[oldIndex] = currentKey;

        return;
      }
    }

    const initialChanges = { ...changes };

    if (this.parentProps.length) {
      for (const prop of this.parentProps) {
        if (prop in data) {
          initialChanges[prop] = data[prop];
        }
      }
    }

    const render = this.render(initialChanges, data);
    const element = /** @type {Element} */ (render.target);

    this.metadata[newIndex] = {
      render,
      element,
      key,
      domNode: element,
    };
    this.keys[newIndex] = key;

    if (this.batchEndIndex === null || this.batchEndIndex !== (newIndex - 1)) {
      this.writeBatch();
      // Start new batch
      this.batchStartIndex = newIndex;
    }
    this.batchEndIndex = newIndex;
    this.queuedElements.push(element);
  }

  removeEntries(startIndex = 0) {
    const { length } = this.metadata;
    for (let index = length - 1; index >= startIndex; index--) {
      const entry = this.metadata[index];
      if (!entry || !entry.domNode) continue;
      entry.domNode.remove();
    }
    this.metadata.length = startIndex;
    this.keys.length = startIndex;
  }

  /**
   * @param {number} [index]
   * @param {ItemMetadata} [metadata]
   * @param {any} [key]
   * @return {boolean} changed
   */
  hide(index, metadata, key) {
    if (!metadata) {
      if (index == null) {
        index = this.keys.indexOf(key);
      }
      metadata = this.metadata[index];
      if (!metadata) {
        return false;
      }
    }

    if (metadata.hidden) return false;

    let { comment, element } = metadata;
    if (!comment) {
      comment = createEmptyComment();
      metadata.comment = comment;
    }

    element.parentNode?.insertBefore(comment, element);
    element.remove();
    metadata.domNode = comment;
    metadata.hidden = true;
    return true;
  }

  /**
   * @param {number} [index]
   * @param {ItemMetadata} [metadata]
   * @param {any} [key]
   * @return {boolean} changed
   */
  show(index, metadata, key) {
    if (!metadata) {
      if (index == null) {
        index = this.keys.indexOf(key);
      }
      metadata = this.metadata[index];
      if (!metadata) {
        return false;
      }
    }

    if (!metadata.hidden) return false;

    const { comment, element } = metadata;

    comment.replaceWith(element);
    metadata.domNode = element;
    metadata.hidden = false;
    return true;
  }
}
