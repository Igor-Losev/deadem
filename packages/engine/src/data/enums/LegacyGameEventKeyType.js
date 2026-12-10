import Assert from '../../core/Assert.js';

/** @type {Map<number, LegacyGameEventKeyType>} */
const registry = new Map();

/**
 * @template {string} [C=string]
 */
class LegacyGameEventKeyType {
    /** @private @type {C} */
    _code;

    /** @private @type {number} */
    _id;

    /**
     * @constructor
     * @param {C} code
     * @param {number} id
     */
    constructor(code, id) {
        Assert.isTrue(typeof code === 'string' && code.length > 0);
        Assert.isTrue(Number.isInteger(id) && !registry.has(id));

        this._code = code;
        this._id = id;

        registry.set(id, this);
    }

    /**
     * @public
     * @static
     * @param {number} id
     * @returns {LegacyGameEventKeyType|null}
     */
    static getById(id) {
        return registry.get(id) || null;
    }

    /**
     * @public
     * @returns {C}
     */
    get code() {
        return this._code;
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
     * @static
     * @returns {LegacyGameEventKeyType<'BOOL'>}
     */
    static get BOOL() {
        return bool;
    }

    /**
     * @public
     * @static
     * @returns {LegacyGameEventKeyType<'BYTE'>}
     */
    static get BYTE() {
        return byte;
    }

    /**
     * @public
     * @static
     * @returns {LegacyGameEventKeyType<'FLOAT'>}
     */
    static get FLOAT() {
        return float;
    }

    /**
     * @public
     * @static
     * @returns {LegacyGameEventKeyType<'LONG'>}
     */
    static get LONG() {
        return long;
    }

    /**
     * @public
     * @static
     * @returns {LegacyGameEventKeyType<'PLAYER_PAWN'>}
     */
    static get PLAYER_PAWN() {
        return playerPawn;
    }

    /**
     * Valve's `player_controller` key type. The wire value is a player slot.
     *
     * @public
     * @static
     * @returns {LegacyGameEventKeyType<'PLAYER_SLOT'>}
     */
    static get PLAYER_SLOT() {
        return playerSlot;
    }

    /**
     * @public
     * @static
     * @returns {LegacyGameEventKeyType<'SHORT'>}
     */
    static get SHORT() {
        return short;
    }

    /**
     * @public
     * @static
     * @returns {LegacyGameEventKeyType<'STRING'>}
     */
    static get STRING() {
        return string;
    }

    /**
     * @public
     * @static
     * @returns {LegacyGameEventKeyType<'UINT64'>}
     */
    static get UINT64() {
        return uint64;
    }
}

const string = new LegacyGameEventKeyType('STRING', 1);
const float = new LegacyGameEventKeyType('FLOAT', 2);
const long = new LegacyGameEventKeyType('LONG', 3);
const short = new LegacyGameEventKeyType('SHORT', 4);
const byte = new LegacyGameEventKeyType('BYTE', 5);
const bool = new LegacyGameEventKeyType('BOOL', 6);
const uint64 = new LegacyGameEventKeyType('UINT64', 7);
const playerPawn = new LegacyGameEventKeyType('PLAYER_PAWN', 8);
const playerSlot = new LegacyGameEventKeyType('PLAYER_SLOT', 9);

export default LegacyGameEventKeyType;
