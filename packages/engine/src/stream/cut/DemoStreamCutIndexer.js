/** @import DemoPacketRaw from '../../data/DemoPacketRaw.js' */
/** @import StringTable from '../../data/tables/string/StringTable.js' */

import Assert from '../../core/Assert.js';

import Transform from '#core/stream/Transform.js';

import StreamConfiguration from '../../configurations/StreamConfiguration.js';

import DemoCutIndex from '../../cut/DemoCutIndex.js';

import DemoPacketType from '../../data/enums/DemoPacketType.js';

import StringTableAccumulator from '../../processing/StringTableAccumulator.js';

import PacketCodec from '../../schema/PacketCodec.js';

/**
 * Indexes a stream of {@link DemoPacketRaw} for cutting: records packet types and ticks,
 * captures cloned string table snapshots before every full packet.
 */
class DemoStreamCutIndexer extends Transform {
    /** @private @type {DemoCutIndex|null} */
    _index = null;

    /** @private @type {Map<number, Array<StringTable>>} */
    _keyframes = new Map();

    /** @private @type {StringTableAccumulator} */
    _stringTableAccumulator;

    /** @private @type {Array<number>} */
    _ticks = [ ];

    /** @private @type {Array<number>} */
    _typeIds = [ ];

    /**
     * @public
     * @constructor
     * @param {StreamConfiguration} configuration
     * @param {PacketCodec} codec
     */
    constructor(configuration, codec) {
        super(configuration.streamHighWaterMark);

        Assert.isTrue(configuration instanceof StreamConfiguration, 'Invalid configuration: expected an instance of StreamConfiguration');
        Assert.isTrue(codec instanceof PacketCodec, 'Invalid codec: expected an instance of PacketCodec');

        this._stringTableAccumulator = new StringTableAccumulator(codec);
    }

    /**
     * Returns the demo index once the stream has finished.
     *
     * @public
     * @returns {DemoCutIndex}
     */
    getIndex() {
        Assert.isTrue(this._index !== null, 'Unable to get the index: the stream has not finished');

        return this._index;
    }

    /**
     * @protected
     * @returns {Promise<void>}
     */
    async _finalize() {
        this._index = new DemoCutIndex(Uint8Array.from(this._typeIds), Int32Array.from(this._ticks), this._keyframes);

        this._stringTableAccumulator.reset();

        this._keyframes = new Map();
        this._ticks = [ ];
        this._typeIds = [ ];
    }

    /**
     * @protected
     * @param {DemoPacketRaw} demoPacketRaw
     * @returns {Promise<void>}
     */
    async _handle(demoPacketRaw) {
        this._typeIds.push(demoPacketRaw.getTypeId());
        this._ticks.push(demoPacketRaw.tick.value);

        if (demoPacketRaw.is(DemoPacketType.DEM_FULL_PACKET)) {
            this._keyframes.set(demoPacketRaw.sequence, this._stringTableAccumulator.getSnapshot());
        } else {
            this._stringTableAccumulator.process(demoPacketRaw);
        }

        this._push(demoPacketRaw);
    }
}

export default DemoStreamCutIndexer;
