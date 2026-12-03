/** @import BitReader from '../core/BitReader.js' */

import FieldPathOperation from '../data/enums/FieldPathOperation.js';

import FieldPathBuilder from '../data/fields/path/FieldPathBuilder.js';
import HuffmanTree from '../data/fields/path/HuffmanTree.js';

const HUFFMAN_TREE_DEPTH = HuffmanTree.DEPTH;
const MAXIMUM_FIELD_PATHS = 65536;
const OPERATIONS = HuffmanTree.OPERATIONS;
const BITS_TABLE = HuffmanTree.PRECALCULATED_TABLE.bits;
const OPS_TABLE = HuffmanTree.PRECALCULATED_TABLE.operations;

class FieldPathExtractor {
    /**
     * @public
     * @constructor
     * @param {BitReader} bitReader
     */
    constructor(bitReader) {
        /** @private */
        this._bitReader = bitReader;

        /** @private */
        this._fieldPathBuilder = new FieldPathBuilder();
        /** @private @type {Array<number>} */
        this._ids = [ ];
    }

    /**
     * @public
     * @returns {Array<number>}
     */
    allIds() {
        const bitReader = this._bitReader;
        const builder = this._fieldPathBuilder;
        const ids = this._ids;

        builder.reset();

        let count = 0;

        for (;;) {
            const unread = bitReader.getUnreadCount();

            if (unread <= 0) {
                break;
            }

            const bits = unread < HUFFMAN_TREE_DEPTH ? unread : HUFFMAN_TREE_DEPTH;

            const code = bitReader.readBitsAsUInt(bits);

            const bitsUsed = BITS_TABLE[code];

            if (bitsUsed > bits) {
                throw new Error(`Truncated field path Huffman code: needed [ ${bitsUsed} ] bit(s), only [ ${bits} ] left`);
            }

            const operation = OPERATIONS[OPS_TABLE[code]];

            bitReader.moveBack(bits - bitsUsed);

            if (operation === FieldPathOperation.FINISH) {
                break;
            }

            if (count >= MAXIMUM_FIELD_PATHS) {
                throw new Error(`Entity field path count exceeds maximum [ ${MAXIMUM_FIELD_PATHS} ]`);
            }

            /** @type {Function} */ (operation.executor)(bitReader, builder);

            ids[count++] = builder.build().id;
        }

        if (bitReader.getUnreadCount() < 0) {
            throw new Error('Field path payload overran buffer');
        }

        ids.length = count;

        return ids;
    }
}

export default FieldPathExtractor;
