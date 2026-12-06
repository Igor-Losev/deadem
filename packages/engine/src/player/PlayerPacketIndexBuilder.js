/** @import DemoPacketRaw from '../data/DemoPacketRaw.js' */
/** @import StringTable from '../data/tables/string/StringTable.js' */

import Assert from '../core/Assert.js';

import DemoPacketType from '../data/enums/DemoPacketType.js';

import StringTableAccumulator from '../processing/StringTableAccumulator.js';

import PacketCodec from '../schema/PacketCodec.js';

import PlayerPacketIndex from './PlayerPacketIndex.js';

/**
 * Builds {@link PlayerPacketIndex} packet by packet, while the demo is being read.
 */
class PlayerPacketIndexBuilder {
    /** @private @type {StringTableAccumulator} */
    _accumulator;

    /** @private @type {PacketCodec} */
    _codec;

    /** @private @type {Array<DemoPacketRaw>} */
    _packets = [ ];

    /** @private @type {Map<number, Array<StringTable>>} */
    _stringTableSnapshots = new Map();

    /**
     * @public
     * @constructor
     * @param {PacketCodec} codec
     */
    constructor(codec) {
        Assert.isTrue(codec instanceof PacketCodec, 'Invalid codec: expected an instance of PacketCodec');

        this._accumulator = new StringTableAccumulator(codec);
        this._codec = codec;
    }

    /**
     * @public
     * @param {DemoPacketRaw} packet
     */
    add(packet) {
        if (packet.is(DemoPacketType.DEM_FULL_PACKET)) {
            this._stringTableSnapshots.set(this._packets.length, this._accumulator.getSnapshot());
        } else {
            this._accumulator.process(packet);
        }

        this._packets.push(packet);
    }

    /**
     * @public
     * @returns {PlayerPacketIndex}
     */
    build() {
        return new PlayerPacketIndex(this._codec, this._packets, this._stringTableSnapshots);
    }
}

export default PlayerPacketIndexBuilder;
