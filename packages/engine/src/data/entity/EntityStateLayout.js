/** @import Serializer from '../fields/Serializer.js' */
/** @import FieldPath from '../fields/path/FieldPath.js' */
/** @import FieldPathTrie from '../fields/path/FieldPathTrie.js' */

import FieldStorageType from '../enums/FieldStorageType.js';

/**
 * Storage plan for entity state.
 */
class EntityStateLayout {
    /**
     * @public
     * @constructor
     * @param {Serializer} serializer
     */
    constructor(serializer) {
        /** @private */
        this._serializer = serializer;

        /** @private */
        this._lengths = {
            float: 0,
            int: 0,
            presence: 0
        };

        /** @private @type {{ byId: Array<EntityFieldMeta|null>, order: Array<EntityFieldMeta> }} */
        this._metas = {
            byId: [ ],
            order: [ ]
        };
    }

    /**
     * Number of float cells (single floats plus vector components) assigned.
     *
     * @public
     * @returns {number}
     */
    getFloatLength() {
        return this._lengths.float;
    }

    /**
     * Number of int cells assigned.
     *
     * @public
     * @returns {number}
     */
    getIntLength() {
        return this._lengths.int;
    }

    /**
     * All assigned field metas in assignment order.
     *
     * @public
     * @returns {Array<EntityFieldMeta>}
     */
    getMetas() {
        return this._metas.order;
    }

    /**
     * Number of presence flags assigned so far (one per typed field).
     *
     * @public
     * @returns {number}
     */
    getPresenceLength() {
        return this._lengths.presence;
    }

    /**
     * Returns the meta for an already-classified field path id.
     *
     * @public
     * @param {number} fieldPathId
     * @returns {EntityFieldMeta|null}
     */
    peek(fieldPathId) {
        return this._metas.byId[fieldPathId] || null;
    }

    /**
     * Returns the meta for a field path id, classifying and assigning a slot on
     * first sighting.
     *
     * @public
     * @param {number} fieldPathId
     * @returns {EntityFieldMeta}
     */
    peekOrAssign(fieldPathId) {
        const existing = this.peek(fieldPathId);

        if (existing !== null) {
            return existing;
        }

        const meta = this._classify(fieldPathId);

        const byId = this._metas.byId;

        for (let i = byId.length; i <= fieldPathId; i++) {
            byId.push(null);
        }

        byId[fieldPathId] = meta;

        this._metas.order.push(meta);

        // Link the field to the length field of the collection it belongs to,
        // so that a shrinking length knows which fields to drop.
        const element = this._serializer.getCollectionElementForFieldPathId(fieldPathId);

        if (element !== null) {
            const collection = this.peekOrAssign(element.collection);

            if (collection.elements === null) {
                collection.elements = [ ];
            }

            meta.element = element.index;

            collection.elements.push(meta);
        }

        return meta;
    }

    /**
     * Fills the node of a field that an entity has for the first time.
     *
     * @internal
     * @public
     * @param {FieldPathTrie} node
     */
    resolve(node) {
        this._serializer.resolve(node);

        node.meta = this.peekOrAssign(/** @type {FieldPath} */ (node.fieldPath).id);
    }

    /**
     * @protected
     * @param {number} fieldPathId
     * @returns {EntityFieldMeta}
     */
    _classify(fieldPathId) {
        const container = this._serializer.getIsContainerForFieldPathId(fieldPathId);
        const descriptor = this._serializer.getDecoderForFieldPathId(fieldPathId).storage;

        switch (descriptor.type) {
            case FieldStorageType.FLOAT:
            case FieldStorageType.VECTOR: {
                const offset = this._lengths.float;

                this._lengths.float += descriptor.dim;

                return createMeta(fieldPathId, descriptor.type, offset, descriptor.dim, this._lengths.presence++, container, false, false);
            }
            case FieldStorageType.INT: {
                const offset = this._lengths.int;

                this._lengths.int += 1;

                return createMeta(fieldPathId, FieldStorageType.INT, offset, 1, this._lengths.presence++, container, descriptor.signed, descriptor.bool);
            }
            default:
                return createMeta(fieldPathId, FieldStorageType.MISC, -1, 0, -1, container, false, false);
        }
    }
}

/**
 * Storage classification for a single field path.
 *
 * `element` is the index of the collection element the field belongs to, or -1.
 * `elements` lists the fields of all elements when the field is the length of a collection, or is null.
 *
 * @typedef {{ id: number, storage: FieldStorageType, offset: number, dim: number, present: number, container: boolean, signed: boolean, bool: boolean, element: number, elements: Array<EntityFieldMeta>|null }} EntityFieldMeta
 */

/**
 * @param {number} id
 * @param {FieldStorageType} storage
 * @param {number} offset
 * @param {number} dim
 * @param {number} present
 * @param {boolean} container
 * @param {boolean} signed
 * @param {boolean} bool
 * @returns {EntityFieldMeta}
 */
function createMeta(id, storage, offset, dim, present, container, signed, bool) {
    return { id, storage, offset, dim, present, container, signed, bool, element: -1, elements: null };
}

export default EntityStateLayout;
