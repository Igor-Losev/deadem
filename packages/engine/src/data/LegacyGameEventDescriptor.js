import Assert from '../core/Assert.js';

import LegacyGameEventKeyType from './enums/LegacyGameEventKeyType.js';

class LegacyGameEventDescriptor {
    /** @private @type {number} */
    _id;

    /** @private @type {Array<LegacyGameEventKeyDescriptor>} */
    _keys;

    /** @private @type {string} */
    _name;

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

        this._id = id;
        this._keys = keys;
        this._name = name;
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
     * @returns {Array<LegacyGameEventKeyDescriptor>}
     */
    get keys() {
        return this._keys;
    }

    /**
     * @public
     * @returns {string}
     */
    get name() {
        return this._name;
    }
}

/**
 * @typedef {{ name: string, type: LegacyGameEventKeyType|null }} LegacyGameEventKeyDescriptor
 */

export default LegacyGameEventDescriptor;
