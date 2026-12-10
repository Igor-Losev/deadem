import Assert from '../core/Assert.js';

import LegacyGameEventKeyType from './enums/LegacyGameEventKeyType.js';

/**
 * @typedef {{ name: string, type: LegacyGameEventKeyType|null }} LegacyGameEventKeyDescriptor
 */

class LegacyGameEventDescriptor {
    /**
     * @constructor
     * @param {number} id
     * @param {string} name
     * @param {Array<LegacyGameEventKeyDescriptor>} keys
     */
    constructor(id, name, keys) {
        Assert.isTrue(Number.isInteger(id));
        Assert.isTrue(typeof name === 'string' && name.length > 0);
        Assert.isTrue(Array.isArray(keys));

        for (const key of keys) {
            Assert.isTrue(typeof key?.name === 'string' && key.name.length > 0);
            Assert.isTrue(key.type === null || key.type instanceof LegacyGameEventKeyType);
        }

        /** @private */
        this._id = id;
        /** @private */
        this._name = name;
        /** @private */
        this._keys = keys;
    }

    /**
     * @public
     * @returns {number}
     */
    get id() {
        return this._id;
    }

    /**
     * @public
     * @returns {string}
     */
    get name() {
        return this._name;
    }

    /**
     * @public
     * @returns {Array<LegacyGameEventKeyDescriptor>}
     */
    get keys() {
        return this._keys;
    }
}

export default LegacyGameEventDescriptor;
