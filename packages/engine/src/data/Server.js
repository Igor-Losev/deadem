import Assert from '../core/Assert.js';

const MAXIMUM_CLASSES = (1 << 30) - 1;

class Server {
    /**
     * @public
     * @constructor
     * @param {number} maxClasses
     * @param {number} maxClients
     * @param {number} tickInterval
     */
    constructor(maxClasses, maxClients, tickInterval) {
        Assert.isTrue(Number.isInteger(maxClasses) && maxClasses > 0 && maxClasses <= MAXIMUM_CLASSES, `Invalid maxClasses [ ${maxClasses} ]: expected an integer in 1..${MAXIMUM_CLASSES}`);
        Assert.isTrue(Number.isInteger(maxClients) && maxClients >= 0, `Invalid maxClients [ ${maxClients} ]: expected a non-negative integer`);
        Assert.isTrue(Number.isFinite(tickInterval) && tickInterval > 0, `Invalid tickInterval [ ${tickInterval} ]: expected a positive finite number`);

        /** @private */
        this._maxClasses = maxClasses;
        /** @private */
        this._maxClients = maxClients;
        /** @private */
        this._tickInterval = tickInterval;

        /** @private */
        this._classIdSizeBits = Math.floor(Math.log2(maxClasses)) + 1;
        /** @private */
        this._tickRate = 1 / tickInterval;
    }

    /**
     * @public
     * @returns {number}
     */
    get classIdSizeBits() {
        return this._classIdSizeBits;
    }

    /**
     * @public
     * @returns {number}
     */
    get maxClasses() {
        return this._maxClasses;
    }

    /**
     * @public
     * @returns {number}
     */
    get maxClients() {
        return this._maxClients;
    }

    /**
     * @public
     * @returns {number}
     */
    get tickInterval() {
        return this._tickInterval;
    }

    /**
     * @public
     * @returns {number}
     */
    get tickRate() {
        return this._tickRate;
    }
}

export default Server;
