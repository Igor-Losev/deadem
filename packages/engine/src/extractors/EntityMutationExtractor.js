/** @import BitReader from '../core/BitReader.js' */

/** @import Entity from '../data/entity/Entity.js' */

/** @import Serializer from '../data/fields/Serializer.js' */
/** @import FieldPath from '../data/fields/path/FieldPath.js' */

import EntityMutationBatch from '../data/entity/EntityMutationBatch.js';

import FieldPathExtractor from './FieldPathExtractor.js';

class EntityMutationExtractor {
    /**
     * @public
     * @constructor
     * @param {BitReader} bitReader
     * @param {Serializer|null} [serializer=null]
     */
    constructor(bitReader, serializer = null) {
        /** @private */
        this._bitReader = bitReader;

        /** @private @type {Serializer|null} */
        this._serializer = serializer;

        /** @private */
        this._fieldPathExtractor = new FieldPathExtractor(bitReader);
    }

    /**
     * @public
     * @param {Serializer} serializer
     */
    set serializer(serializer) {
        this._serializer = serializer;
    }

    /**
     * Extracts all entity mutations from the buffer as a {@link EntityMutationBatch}.
     *
     * @public
     * @returns {EntityMutationBatch}
     */
    all() {
        const serializer = /** @type {Serializer} */ (this._serializer);

        const nodes = this._fieldPathExtractor.all(serializer.fieldPathRegistry);

        const ids = new Uint32Array(nodes.length);
        const values = new Array(nodes.length);

        for (let i = 0; i < nodes.length; i++) {
            const node = nodes[i];

            if (node.decoder === null) {
                serializer.resolve(node);
            }

            ids[i] = /** @type {FieldPath} */ (node.fieldPath).id;
            values[i] = node.decoder(this._bitReader);
        }

        if (this._bitReader.getUnreadCount() < 0) {
            throw new Error('Entity field values overran buffer');
        }

        return new EntityMutationBatch(ids, values);
    }

    /**
     * Decodes all mutations in bit-stream order and applies them to the entity.
     *
     * @public
     * @param {Entity} entity
     */
    applyTo(entity) {
        const serializer = /** @type {Serializer} */ (this._serializer);

        const nodes = this._fieldPathExtractor.all(serializer.fieldPathRegistry);

        for (let i = 0; i < nodes.length; i++) {
            const node = nodes[i];

            if (node.decoder === null) {
                serializer.resolve(node);
            }

            entity.updateByFieldPathId(/** @type {FieldPath} */ (node.fieldPath).id, node.decoder(this._bitReader));
        }

        if (this._bitReader.getUnreadCount() < 0) {
            throw new Error('Entity field values overran buffer');
        }
    }

    /**
     * Advances the buffer past one entity's worth of mutations without
     * producing any output. Decoders still run so the bit-stream stays
     * correctly aligned for subsequent entities.
     *
     * @public
     */
    skip() {
        const serializer = /** @type {Serializer} */ (this._serializer);

        const nodes = this._fieldPathExtractor.all(serializer.fieldPathRegistry);

        for (let i = 0; i < nodes.length; i++) {
            const node = nodes[i];

            if (node.decoder === null) {
                serializer.resolve(node);
            }

            node.decoder(this._bitReader);
        }

        if (this._bitReader.getUnreadCount() < 0) {
            throw new Error('Entity field values overran buffer');
        }
    }
}

export default EntityMutationExtractor;
