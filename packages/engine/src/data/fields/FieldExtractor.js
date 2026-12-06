/** @import FieldPath from './path/FieldPath.js' */
/** @import FieldPathRegistry from './path/FieldPathRegistry.js' */
/** @import FieldPathTrie from './path/FieldPathTrie.js' */

import Assert from '../../core/Assert.js';

/**
 * Stateful cursor that combines a path trie node with a raw value reader.
 * Each {@link Field} receives one extractor positioned at its own base slot
 * and navigates deeper through {@link #enter} / {@link #exit}.
 */
class FieldExtractor {
    /**
     * @public
     * @constructor
     * @param {(fieldPath: FieldPath) => *} readField
     * @param {FieldPathRegistry} fieldPathRegistry
     * @param {FieldPathTrie} node
     */
    constructor(readField, fieldPathRegistry, node) {
        Assert.isTrue(typeof readField === 'function');

        /** @private */
        this._readField = readField;
        /** @private */
        this._fieldPathRegistry = fieldPathRegistry;
        /** @private */
        this._node = node;
    }

    /**
     * Shortcut for reading a single leaf one level below: enter → read → exit.
     *
     * @public
     * @param {number} index
     * @returns {*}
     */
    at(index) {
        this.enter(index);

        const value = this.read();

        this.exit();

        return value;
    }

    /**
     * Descends one level deeper.
     *
     * @public
     * @param {number} index
     */
    enter(index) {
        this._node = this._node.descend(index);
    }

    /**
     * Ascends one level back.
     *
     * @public
     */
    exit() {
        this._node = this._node.parent;
    }

    /**
     * Reads the value at the current node.
     *
     * @public
     * @returns {*}
     */
    read() {
        return this._readField(this._fieldPathRegistry.register(this._node));
    }
}

export default FieldExtractor;
