/** @import DemoPacketRawReplayWriter from '../writers/DemoPacketRawReplayWriter.js' */

import Assert from '../core/Assert.js';

import DemoFormat from '../data/DemoFormat.js';
import DemoPacketRaw from '../data/DemoPacketRaw.js';
import VarInt32 from '../data/VarInt32.js';

import DemoSource from '../data/enums/DemoSource.js';

/**
 * Extracts {@link DemoPacketRaw} from bytes.
 *
 * The counterpart of {@link DemoPacketRawReplayWriter}.
 */
class DemoPacketRawReplayExtractor {
    /**
     * @public
     * @constructor
     * @param {Uint8Array} buffer
     */
    constructor(buffer) {
        /** @private */
        this._buffer = buffer;

        /** @private */
        this._tail = buffer;
    }

    /**
     * @public
     * @returns {Uint8Array}
     */
    get tail() {
        return this._tail;
    }

    /**
     * @public
     * @param {number} sequenceStart
     * @returns {Generator<DemoPacketRaw|null, void, *>}
     */
    *retrieve(sequenceStart) {
        Assert.isTrue(Number.isInteger(sequenceStart));

        this._tail = this._buffer;

        for (let sequence = sequenceStart; true; sequence++) {
            let offset = 0;

            const type = VarInt32.parse(this._tail.subarray(offset));

            if (type === null) {
                yield null;

                break;
            }

            if (type.value < 0) {
                throw new Error(`Invalid packet type [ ${type.value} ]`);
            }

            offset += type.size;

            const tick = VarInt32.parse(this._tail.subarray(offset));

            if (tick === null) {
                yield null;

                break;
            }

            offset += tick.size;

            const frame = VarInt32.parse(this._tail.subarray(offset));

            if (frame === null) {
                yield null;

                break;
            }

            if (frame.value < 0 || frame.value > DemoFormat.MAXIMUM_PACKET_SIZE_BYTES) {
                throw new Error(`Invalid packet size [ ${frame.value} ] bytes`);
            }

            offset += frame.size;

            if (this._tail.length - offset >= frame.value) {
                yield new DemoPacketRaw(sequence, type, DemoSource.REPLAY, tick, frame, this._tail.subarray(offset, offset + frame.value));

                offset += frame.value;

                this._tail = this._tail.subarray(offset);
            } else {
                yield null;

                break;
            }
        }
    }
}

export default DemoPacketRawReplayExtractor;
