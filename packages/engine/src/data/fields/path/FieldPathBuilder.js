/** @import FieldPath from './FieldPath.js' */
/** @import FieldPathRegistry from './FieldPathRegistry.js' */
/** @import FieldPathTrie from './FieldPathTrie.js' */

const MAX_LENGTH = 7;

/**
 * Builds a {@link FieldPath} step by step over the trie of a {@link FieldPathRegistry}.
 */
class FieldPathBuilder {
    /**
     * @public
     * @constructor
     */
    constructor() {
        /** @private @type {FieldPathRegistry} */
        this._registry = /** @type {*} */ (null);
        /** @private @type {FieldPathTrie} */
        this._node = /** @type {*} */ (null);
    }

    /**
     * Increments the value at the given index.
     *
     * @public
     * @param {number} value
     * @param {number=} index
     */
    add(value, index) {
        const last = this._node.depth - 1;

        if (last < 0) {
            throw new Error(`Unable to add value [ ${value} ] - path is empty`);
        }

        if (index === undefined || index === last) {
            this._node = this._node.parent.descend(this._node.value + value);

            return;
        }

        if (index > last) {
            throw new Error(`Unable to add value [ ${value} ] - index [ ${index} ] is bigger than path length [ ${this._node.depth} ]`);
        }

        const path = this._node.toPath();

        path[index] += value;

        this._node = this._registry.reach(path);
    }

    /**
     * Builds the {@link FieldPath} from the current state.
     *
     * @public
     * @returns {FieldPath}
     */
    build() {
        return this._node.fieldPath !== null ? this._node.fieldPath : this._registry.register(this._node);
    }

    /**
     * Drops the last `count` elements.
     *
     * @public
     * @param {number} count
     */
    drop(count) {
        if (count > this._node.depth) {
            throw new Error(`Unable to drop [ ${count} ] items - path has only [ ${this._node.depth} ] items`);
        }

        for (let i = 0; i < count; i++) {
            this._node = this._node.parent;
        }
    }

    /**
     * @public
     * @returns {number}
     */
    getLength() {
        return this._node.depth;
    }

    /**
     * Appends a value to the path.
     *
     * @public
     * @param {number} value
     */
    push(value) {
        if (this._node.depth >= MAX_LENGTH) {
            throw new Error(`Unable to push value [ ${value} ] - path is full`);
        }

        this._node = this._node.descend(value);
    }

    /**
     * Moves the builder to the initial node of the given registry.
     *
     * @public
     * @param {FieldPathRegistry} registry
     */
    reset(registry) {
        this._registry = registry;
        this._node = registry.initial;
    }

    /**
     * Sets the value at the given index.
     *
     * @public
     * @param {number} value
     * @param {number=} index
     */
    set(value, index) {
        if (index === undefined || index === this._node.depth - 1) {
            this._node = this._node.parent.descend(value);

            return;
        }

        const path = this._node.toPath();

        path[index] = value;

        this._node = this._registry.reach(path);
    }
}

export default FieldPathBuilder;
