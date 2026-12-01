/** @import DemoPacketRaw from '../data/DemoPacketRaw.js' */
/** @import StringTable from '../data/tables/string/StringTable.js' */

import Assert from '../core/Assert.js';

import MessagePacket from '../data/MessagePacket.js';

import DemoPacketType from '../data/enums/DemoPacketType.js';
import MessagePacketType from '../data/enums/MessagePacketType.js';

import StringTableContainer from '../data/tables/string/StringTableContainer.js';

import StringTableHandler from '../handlers/StringTableHandler.js';

import PacketCodec from '../schema/PacketCodec.js';

const STRING_TABLE_DEMO_PACKET_TYPE_IDS = new Set([
    DemoPacketType.DEM_PACKET.id,
    DemoPacketType.DEM_SIGNON_PACKET.id,
    DemoPacketType.DEM_STRING_TABLES.id
]);

const STRING_TABLE_MESSAGE_PACKET_TYPE_IDS = new Set([
    MessagePacketType.SVC_CLEAR_ALL_STRING_TABLES.id,
    MessagePacketType.SVC_CREATE_STRING_TABLE.id,
    MessagePacketType.SVC_UPDATE_STRING_TABLE.id
]);

/**
 * Accumulates string table state.
 */
class StringTableAccumulator {
    /** @private @type {PacketCodec} */
    _codec;

    /** @private @type {StringTableContainer} */
    _container = new StringTableContainer();

    /** @private @type {StringTableHandler} */
    _handler;

    /**
     * @public
     * @constructor
     * @param {PacketCodec} codec
     */
    constructor(codec) {
        Assert.isTrue(codec instanceof PacketCodec, 'Invalid codec: expected an instance of PacketCodec');

        this._codec = codec;
        this._handler = new StringTableHandler(null, this._container);
    }

    /**
     * Returns cloned copies of all current tables.
     *
     * @public
     * @returns {Array<StringTable>}
     */
    getSnapshot() {
        return this._container.getTables().map(table => table.clone());
    }

    /**
     * Applies string table changes from the packet, if any.
     *
     * @public
     * @param {DemoPacketRaw} demoPacketRaw
     */
    process(demoPacketRaw) {
        if (!STRING_TABLE_DEMO_PACKET_TYPE_IDS.has(demoPacketRaw.getTypeId())) {
            return;
        }

        const demoPacket = this._codec.decodeDemoPacketRaw(demoPacketRaw, getIsStringTableMessage);

        Assert.isTrue(demoPacket !== null, `Unable to read the string tables of packet [ ${demoPacketRaw.sequence} ]`);

        if (demoPacket.is(DemoPacketType.DEM_STRING_TABLES)) {
            this._handler.applyEvents(this._handler.extractInstantiate(demoPacket.data));

            return;
        }

        if (demoPacket.is(DemoPacketType.DEM_PACKET) || demoPacket.is(DemoPacketType.DEM_SIGNON_PACKET)) {
            const messagePackets = demoPacket.data.messagePackets;

            for (let i = 0; i < messagePackets.length; i++) {
                const messagePacket = messagePackets[i];

                if (!(messagePacket instanceof MessagePacket)) {
                    throw new Error(`Unable to read string table message [ ${messagePacket.type} ] of packet [ ${demoPacketRaw.sequence} ]`);
                }

                this._handleMessage(messagePacket);
            }
        }
    }

    /**
     * @public
     */
    reset() {
        this._container.clear();
    }

    /**
     * @private
     * @param {MessagePacket} messagePacket
     */
    _handleMessage(messagePacket) {
        switch (messagePacket.type) {
            case MessagePacketType.SVC_CLEAR_ALL_STRING_TABLES: {
                this._handler.applyEvents(this._handler.extractClear());

                break;
            }
            case MessagePacketType.SVC_CREATE_STRING_TABLE: {
                this._handler.applyEvents(this._handler.extractCreate(messagePacket.data));

                break;
            }
            case MessagePacketType.SVC_UPDATE_STRING_TABLE: {
                this._handler.applyEvents(this._handler.extractUpdate(messagePacket.data));

                break;
            }
            default: {
                break;
            }
        }
    }
}

/**
 * @param {number} typeId
 * @returns {boolean}
 */
function getIsStringTableMessage(typeId) {
    return STRING_TABLE_MESSAGE_PACKET_TYPE_IDS.has(typeId);
}

export default StringTableAccumulator;
