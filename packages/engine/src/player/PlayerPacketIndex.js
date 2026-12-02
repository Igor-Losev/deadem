/** @import DemoPacketRaw from '../data/DemoPacketRaw.js' */
/** @import StringTable from '../data/tables/string/StringTable.js' */

import Assert from '../core/Assert.js';

import DemoFormat from '../data/DemoFormat.js';

import DemoPacketType from '../data/enums/DemoPacketType.js';

import StringTableAccumulator from '../processing/StringTableAccumulator.js';

import PacketCodec from '../schema/PacketCodec.js';

class PlayerPacketIndex {
    /** @private @type {Array<number>} */
    _bootstrap = [ ];

    /** @private @type {PacketCodec} */
    _codec;

    /** @private @type {Array<number>} */
    _keyframes = [ ];

    /** @private @type {Array<DemoPacketRaw>} */
    _packets;

    /** @private @type {Map<number, Array<StringTable>>} */
    _stringTableSnapshots = new Map();

    /** @private */
    _tickOffsets = new Int32Array(0);

    /** @private */
    _ticks = {
        first: DemoFormat.INITIAL_TICK,
        last: DemoFormat.INITIAL_TICK
    };

    /** @private */
    _uniqueTicks = new Int32Array(0);

    /**
     * @public
     * @constructor
     * @param {PacketCodec} codec
     * @param {Array<DemoPacketRaw>} packets
     */
    constructor(codec, packets) {
        Assert.isTrue(codec instanceof PacketCodec, 'Invalid codec: expected an instance of PacketCodec');
        Assert.isTrue(Array.isArray(packets), 'packets must be an array');

        this._codec = codec;
        this._packets = packets;

        this._build();
    }

    /**
     * @public
     * @returns {number}
     */
    get firstTick() {
        return this._ticks.first;
    }

    /**
     * Returns all keyframe indices.
     *
     * @public
     * @returns {Array<number>}
     */
    get keyframes() {
        return this._keyframes;
    }

    /**
     * @public
     * @returns {number}
     */
    get lastTick() {
        return this._ticks.last;
    }

    /**
     * Returns the total number of packets.
     *
     * @public
     * @returns {number}
     */
    get length() {
        return this._packets.length;
    }

    /**
     * Returns the next tick info from the given cursor position.
     *
     * @public
     * @param {number} position - Current position in the unique ticks index.
     * @returns {{tick: number, count: number, position: number}|null}
     */
    advance(position) {
        const next = position + 1;

        if (next >= this._uniqueTicks.length) {
            return null;
        }

        return {
            tick: this._uniqueTicks[next],
            count: this._tickOffsets[next + 1] - this._tickOffsets[next],
            position: next
        };
    }

    /**
     * Returns a packet by index.
     *
     * @public
     * @param {number} index
     * @returns {DemoPacketRaw|null}
     */
    get(index) {
        Assert.isTrue(Number.isInteger(index), 'index must be an integer');

        return this._packets[index] || null;
    }

    /**
     * Returns a packet by index or throws if not found.
     *
     * @public
     * @param {number} index
     * @returns {DemoPacketRaw}
     */
    getOrFail(index) {
        const packet = this.get(index);

        if (packet === null) {
            throw new Error(`Packet not found at index [ ${index} ]`);
        }

        return packet;
    }

    /**
     * Returns the packets and string table snapshot to replay up to the specified tick.
     *
     * @public
     * @param {number} tick
     * @returns {{bootstrap: Array<number>, stringTables: Array<StringTable>|null, from: number, to: number}}
     */
    getSeekPlan(tick) {
        Assert.isTrue(Number.isInteger(tick), 'tick must be an integer');

        const targetTick = Math.max(tick, this._ticks.first);

        const keyframeIndex = this._findKeyframeBefore(targetTick);
        const afterTickPosition = this._findTickPositionAfter(targetTick);

        const from = keyframeIndex ?? this._tickOffsets[0];
        const to = afterTickPosition !== -1 ? this._tickOffsets[afterTickPosition] : this._packets.length;

        const stringTables = keyframeIndex !== null
            ? (this._stringTableSnapshots.get(keyframeIndex) ?? null)
            : null;

        return {
            bootstrap: this._bootstrap.slice(),
            stringTables,
            from,
            to
        };
    }

    /**
     * Returns the position of the given tick in the unique ticks index.
     *
     * @public
     * @param {number} tick
     * @returns {number} Position in _uniqueTicks, or -1 if not found.
     */
    getTickPosition(tick) {
        Assert.isTrue(Number.isInteger(tick), 'tick must be an integer');

        let left = 0;
        let right = this._uniqueTicks.length;

        while (left < right) {
            const mid = (left + right) >>> 1;

            if (this._uniqueTicks[mid] < tick) {
                left = mid + 1;
            } else {
                right = mid;
            }
        }

        if (left >= this._uniqueTicks.length || this._uniqueTicks[left] !== tick) {
            return -1;
        }

        return left;
    }

    /**
     * Returns the previous tick info from the given cursor position.
     *
     * @public
     * @param {number} position - Current position in the unique ticks index.
     * @returns {{tick: number, position: number}|null}
     */
    retreat(position) {
        const prev = position - 1;

        if (prev < 0) {
            return null;
        }

        return {
            tick: this._uniqueTicks[prev],
            position: prev
        };
    }

    /**
     * Builds the keyframe index and unique tick lookup tables.
     *
     * @protected
     */
    _build() {
        const accumulator = new StringTableAccumulator(this._codec);

        let start = -1;
        let firstTick = DemoFormat.INITIAL_TICK;

        for (let i = 0; i < this._packets.length; i++) {
            const packet = this._packets[i];
            const tick = packet.tick.value;

            if (this._codec.getIsBootstrap(packet)) {
                this._bootstrap.push(i);
            } else if (start === -1 && tick !== DemoFormat.INITIAL_TICK) {
                start = i;
                firstTick = tick;
            }

            if (packet.is(DemoPacketType.DEM_FULL_PACKET)) {
                const isSeekable = i === start || tick > firstTick;

                if (isSeekable) {
                    this._keyframes.push(i);
                    this._stringTableSnapshots.set(i, accumulator.getSnapshot());
                }
            } else {
                accumulator.process(packet);
            }
        }

        accumulator.reset();

        const uniqueTicks = [ ];
        const tickOffsets = [ ];

        let lastTick = null;

        for (let i = start === -1 ? 0 : start; i < this._packets.length; i++) {
            const tick = this._packets[i].tick.value;

            if (tick !== lastTick) {
                uniqueTicks.push(tick);
                tickOffsets.push(i);
                lastTick = tick;
            }
        }

        tickOffsets.push(this._packets.length);

        this._uniqueTicks = Int32Array.from(uniqueTicks);
        this._tickOffsets = Int32Array.from(tickOffsets);

        this._ticks.first = this._uniqueTicks.length > 0 ? this._uniqueTicks[0] : DemoFormat.INITIAL_TICK;
        this._ticks.last = this._uniqueTicks.length > 0 ? this._uniqueTicks[this._uniqueTicks.length - 1] : DemoFormat.INITIAL_TICK;
    }

    /**
     * Finds the nearest keyframe index at or before the specified tick.
     *
     * @protected
     * @param {number} tick
     * @returns {number|null} Packet index of the keyframe, or null if none exists at or before the tick.
     */
    _findKeyframeBefore(tick) {
        Assert.isTrue(Number.isInteger(tick), 'tick must be an integer');

        let left = 0;
        let right = this._keyframes.length - 1;
        let result = -1;

        while (left <= right) {
            const mid = (left + right) >>> 1;
            const keyframeIndex = this._keyframes[mid];
            const keyframeTick = this._packets[keyframeIndex].tick.value;

            if (keyframeTick <= tick) {
                result = mid;
                left = mid + 1;
            } else {
                right = mid - 1;
            }
        }

        return result !== -1 ? this._keyframes[result] : null;
    }

    /**
     * Finds the first position in _uniqueTicks with a tick strictly greater than the specified tick.
     *
     * @protected
     * @param {number} tick
     * @returns {number} Position in _uniqueTicks, or -1 if not found.
     */
    _findTickPositionAfter(tick) {
        let left = 0;
        let right = this._uniqueTicks.length;

        while (left < right) {
            const mid = (left + right) >>> 1;

            if (this._uniqueTicks[mid] <= tick) {
                left = mid + 1;
            } else {
                right = mid;
            }
        }

        return left < this._uniqueTicks.length ? left : -1;
    }
}

export default PlayerPacketIndex;
