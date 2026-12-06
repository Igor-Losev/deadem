/** @import FieldPath from './FieldPath.js' */

/** @import Serializer from '../Serializer.js' */

import FieldPathTrie from './FieldPathTrie.js';

/**
 * All field paths of one {@link Serializer}.
 */
class FieldPathRegistry {
    /** @private @type {FieldPathTrie} */
    _initial;

    /** @private @type {Array<FieldPath>} */
    _paths = [ ];

    /** @private */
    _root = new FieldPathTrie();

    /**
     * @public
     * @constructor
     */
    constructor() {
        this._initial = this._root.descend(-1);
    }

    /**
     * The node every entity update starts from.
     *
     * @public
     * @returns {FieldPathTrie}
     */
    get initial() {
        return this._initial;
    }

    /**
     * Returns the cached {@link FieldPath} for the given path, creating it on miss.
     *
     * @public
     * @param {Array<number>} path
     * @returns {FieldPath}
     */
    build(path) {
        return this.register(this._root.reach(path));
    }

    /**
     * @public
     * @param {number} id
     * @returns {FieldPath}
     */
    getById(id) {
        return this._paths[id];
    }

    /**
     * Returns the trie node of the given path, creating missing nodes.
     *
     * @public
     * @param {Array<number>} path
     * @returns {FieldPathTrie}
     */
    reach(path) {
        return this._root.reach(path);
    }

    /**
     * Returns the {@link FieldPath} of the given node, creating it on miss.
     *
     * @public
     * @param {FieldPathTrie} node
     * @returns {FieldPath}
     */
    register(node) {
        if (node.fieldPath !== null) {
            return node.fieldPath;
        }

        const fieldPath = node.resolve(this._paths.length);

        this._paths.push(fieldPath);

        return fieldPath;
    }
}

export default FieldPathRegistry;
