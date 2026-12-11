const registry = {
    byId: new Map()
};

/**
 * @typedef {'DEMO_PACKET'|'ENTITY_PACKET'|'LEGACY_GAME_EVENT'|'MESSAGE_PACKET'|'STRING_TABLE'|'USER_COMMAND'} InterceptorStageCode
 */

/**
 * @template {string} [C=string]
 */
class InterceptorStage {
    /**
     * @constructor
     * @param {C} code
     * @param {number} id
     * @param {boolean} [postOnly=false]
     */
    constructor(code, id, postOnly = false) {
        /** @private */
        this._code = code;
        /** @private */
        this._id = id;
        /** @private */
        this._postOnly = postOnly;

        registry.byId.set(id, this);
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
     * Whether the stage has no pre phase.
     *
     * @public
     * @returns {boolean}
     */
    get postOnly() {
        return this._postOnly;
    }

    /**
     * @public
     * @static
     * @returns {Array<InterceptorStage<InterceptorStageCode>>}
     */
    static getAll() {
        return Array.from(registry.byId.values());
    }

    /**
     * @public
     * @static
     * @returns {InterceptorStage<'DEMO_PACKET'>}
     */
    static get DEMO_PACKET() {
        return demoPacket;
    }

    /**
     * @public
     * @static
     * @returns {InterceptorStage<'ENTITY_PACKET'>}
     */
    static get ENTITY_PACKET() {
        return entityPacket;
    }

    /**
     * @public
     * @static
     * @returns {InterceptorStage<'LEGACY_GAME_EVENT'>}
     */
    static get LEGACY_GAME_EVENT() {
        return legacyGameEvent;
    }

    /**
     * @public
     * @static
     * @returns {InterceptorStage<'MESSAGE_PACKET'>}
     */
    static get MESSAGE_PACKET() {
        return messagePacket;
    }

    /**
     * @public
     * @static
     * @returns {InterceptorStage<'STRING_TABLE'>}
     */
    static get STRING_TABLE() {
        return stringTable;
    }

    /**
     * @public
     * @static
     * @returns {InterceptorStage<'USER_COMMAND'>}
     */
    static get USER_COMMAND() {
        return userCommand;
    }
}

const demoPacket = new InterceptorStage('DEMO_PACKET', 0);
const messagePacket = new InterceptorStage('MESSAGE_PACKET', 1);
const entityPacket = new InterceptorStage('ENTITY_PACKET', 2);
const userCommand = new InterceptorStage('USER_COMMAND', 3, true);
const stringTable = new InterceptorStage('STRING_TABLE', 4);
const legacyGameEvent = new InterceptorStage('LEGACY_GAME_EVENT', 5, true);

export default InterceptorStage;
