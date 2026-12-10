/** @import LegacyGameEventDescriptor from './LegacyGameEventDescriptor.js' */

import Assert from '../core/Assert.js';

import Entity from './entity/Entity.js';

import LegacyGameEventKeyType from './enums/LegacyGameEventKeyType.js';

const EVENT_HANDLE_INDEX_BITS = 15;
const HANDLE_SERIAL_MASK = 0x3FF;

/** @typedef {string|number|boolean|bigint|null} LegacyGameEventValue */

/**
 * @typedef {{
 *     type: number,
 *     valString: string,
 *     valFloat: number,
 *     valLong: number,
 *     valShort: number,
 *     valByte: number,
 *     valBool: boolean,
 *     valUint64: bigint
 * }} LegacyGameEventMessageKey
 */

/**
 * @typedef {{ eventid: number, keys: Array<LegacyGameEventMessageKey>, serverTick: number }} LegacyGameEventMessage
 */

/**
 * @typedef {{ descriptors: Array<{
 *     eventid: number,
 *     name: string,
 *     keys: Array<{ name: string, type: number }>
 * }> }} LegacyGameEventListMessage
 */

class LegacyGameEvent {
    /**
     * @constructor
     * @param {LegacyGameEventDescriptor} descriptor
     * @param {number|null} serverTick
     * @param {Partial<Record<string, LegacyGameEventValue>>} values
     */
    constructor(descriptor, serverTick, values) {
        /** @private */
        this._descriptor = descriptor;
        /** @private */
        this._name = descriptor.name;
        /** @private */
        this._serverTick = serverTick;
        /** @private */
        this._values = values;
    }

    /**
     * @public
     * @returns {LegacyGameEventDescriptor}
     */
    get descriptor() {
        return this._descriptor;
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
     * @returns {number|null}
     */
    get serverTick() {
        return this._serverTick;
    }

    /**
     * @public
     * @returns {Partial<Record<string, LegacyGameEventValue>>}
     */
    get values() {
        return this._values;
    }

    /**
     * @internal
     * @public
     * @static
     * @param {LegacyGameEventDescriptor} descriptor
     * @param {LegacyGameEventMessage} message
     * @returns {LegacyGameEvent}
     */
    static fromMessage(descriptor, message) {
        Assert.isTrue(
            descriptor.keys.length === message.keys.length,
            `Legacy game event [ ${descriptor.name} ] has [ ${message.keys.length} ] keys, expected [ ${descriptor.keys.length} ]`
        );

        const values = Object.fromEntries(descriptor.keys.map(({ name }, index) => [ name, readValue(message.keys[index]) ]));
        const serverTick = Object.hasOwn(message, 'serverTick') ? message.serverTick : null;

        return new LegacyGameEvent(descriptor, serverTick, values);
    }
}

/**
 * @param {LegacyGameEventMessageKey} key
 * @returns {LegacyGameEventValue}
 */
function readValue(key) {
    switch (key.type) {
        case LegacyGameEventKeyType.STRING.id:
            return key.valString;
        case LegacyGameEventKeyType.FLOAT.id:
            return key.valFloat;
        case LegacyGameEventKeyType.LONG.id:
            return key.valLong;
        case LegacyGameEventKeyType.SHORT.id:
        case LegacyGameEventKeyType.PLAYER_SLOT.id:
            return key.valShort;
        case LegacyGameEventKeyType.BYTE.id:
            return key.valByte;
        case LegacyGameEventKeyType.BOOL.id:
            return key.valBool;
        case LegacyGameEventKeyType.UINT64.id:
            return key.valUint64;
        case LegacyGameEventKeyType.PLAYER_PAWN.id:
            return toEntityHandle(key.valLong);
        default:
            return null;
    }
}

/**
 * @param {number} raw
 * @returns {number}
 */
function toEntityHandle(raw) {
    const index = raw & Entity.INDEX_MASK;
    const serial = (raw >>> EVENT_HANDLE_INDEX_BITS) & HANDLE_SERIAL_MASK;

    return ((serial << Entity.INDEX_BITS) | index) >>> 0;
}

export default LegacyGameEvent;
