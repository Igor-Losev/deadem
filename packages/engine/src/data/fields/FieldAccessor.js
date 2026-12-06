/** @import Field from './Field.js' */
/** @import FieldPath from './path/FieldPath.js' */
/** @import FieldPathTrie from './path/FieldPathTrie.js' */

import FieldExtractor from './FieldExtractor.js';
import FieldPathBuilder from './path/FieldPathBuilder.js';

/**
 * Compiled, entity-independent plan for reading one field in its natural shape
 * (scalar, array, or object).
 */
class FieldAccessor {
    /**
     * @public
     * @constructor
     * @param {Field} field
     * @param {FieldPathTrie} node
     * @param {number|null} [elementIndex=null]
     */
    constructor(field, node, elementIndex = null) {
        /** @private */
        this._field = field;
        /** @private */
        this._node = node;
        /** @private */
        this._fieldPath = FieldPathBuilder.register(node);
        /** @private */
        this._elementIndex = elementIndex;
    }

    /**
     * The schema field this accessor addresses.
     *
     * @public
     * @returns {Field}
     */
    get field() {
        return this._field;
    }

    /**
     * Field path of the addressed node.
     *
     * @public
     * @returns {FieldPath}
     */
    get fieldPath() {
        return this._fieldPath;
    }

    /**
     * @public
     * @param {(fieldPath: FieldPath) => *} readField
     * @returns {*}
     */
    read(readField) {
        const extractor = new FieldExtractor(readField, this._node);

        if (this._elementIndex !== null) {
            return this._field.unpackElement(extractor, this._elementIndex);
        }

        return this._field.unpack(extractor);
    }
}

export default FieldAccessor;
