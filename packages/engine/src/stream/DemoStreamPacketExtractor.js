/** @import DemoStreamPacketWriter from './DemoStreamPacketWriter.js' */

import Assert from '../core/Assert.js';

import Transform from '#core/stream/Transform.js';

import StreamConfiguration from '../configurations/StreamConfiguration.js';

import DemoFormat from '../data/DemoFormat.js';

import DemoSource from '../data/enums/DemoSource.js';
import PerformanceTrackerCategory from '../data/enums/PerformanceTrackerCategory.js';

import ParserDiagnostics from '../diagnostics/ParserDiagnostics.js';

import DemoPacketRawBroadcastExtractor from '../extractors/DemoPacketRawBroadcastExtractor.js';
import DemoPacketRawReplayExtractor from '../extractors/DemoPacketRawReplayExtractor.js';

const EMPTY_BUFFER = new Uint8Array(0);
const HEADER_SIZE_BYTES = DemoFormat.REPLAY_HEADER_SIZE_BYTES;
const STAMP = DemoFormat.STAMP;

/**
 * Extracts one or more {@link DemoPacketRaw} from a given buffer.
 *
 * Packets may vary in size, so if a chunk doesn't contain the complete data,
 * the {@link DemoStreamPacketExtractor} will wait for subsequent chunks to complete
 * the extraction of the {@link DemoPacketRaw}. A replay stream starts with a header,
 * which is validated and skipped.
 *
 * The counterpart of {@link DemoStreamPacketWriter}.
 */
class DemoStreamPacketExtractor extends Transform {
    /** @private */
    _counts = {
        bytes: 0,
        chunks: 0,
        packets: 0
    };

    /** @private @type {ParserDiagnostics} */
    _diagnostics;

    /** @private @type {DemoSource} */
    _source;

    /** @private @type {Uint8Array} */
    _tail = EMPTY_BUFFER;

    /**
     * @public
     * @constructor
     * @param {StreamConfiguration} configuration
     * @param {ParserDiagnostics} diagnostics
     * @param {DemoSource} source
     */
    constructor(configuration, diagnostics, source) {
        super(configuration.streamHighWaterMark);

        Assert.isTrue(configuration instanceof StreamConfiguration, 'Invalid configuration: expected an instance of StreamConfiguration');
        Assert.isTrue(diagnostics instanceof ParserDiagnostics, 'Invalid diagnostics: expected an instance of ParserDiagnostics');
        Assert.isTrue(source instanceof DemoSource);

        this._diagnostics = diagnostics;
        this._source = source;
    }

    /**
     * @public
     * @returns {{bytes: number, chunks: number, packets: number}}
     */
    get counts() {
        return this._counts;
    }

    /**
     * @protected
     * @returns {Promise<void>}
     */
    async _finalize() {
        if (this._source === DemoSource.REPLAY && this._counts.bytes === 0) {
            throw new Error(`Invalid replay header: expected [ ${HEADER_SIZE_BYTES} ] bytes, got [ ${this._tail.length} ]`);
        }

        if (this._tail.length !== 0) {
            this._diagnostics.logger.warn(`DemoStreamPacketExtractor._flush() is called. However, there are [ ${this._tail.length} ] unhandled bytes. This should never happen`);
        }
    }

    /**
     * @protected
     * @param {Uint8Array} chunk
     */
    async _handle(chunk) {
        let buffer = chunk;

        if (this._tail.length !== 0) {
            const combined = new Uint8Array(this._tail.length + buffer.length);

            combined.set(this._tail);
            combined.set(buffer, this._tail.length);

            buffer = combined;

            this._tail = EMPTY_BUFFER;
        }

        if (this._source === DemoSource.REPLAY && this._counts.bytes === 0) {
            if (buffer.length < HEADER_SIZE_BYTES) {
                this._tail = buffer;

                return;
            }

            validateStamp(buffer);

            buffer = buffer.subarray(HEADER_SIZE_BYTES);

            this._counts.bytes += HEADER_SIZE_BYTES;
        }

        let extractor;

        if (this._source === DemoSource.HTTP_BROADCAST) {
            extractor = new DemoPacketRawBroadcastExtractor(buffer);
        } else {
            extractor = new DemoPacketRawReplayExtractor(buffer);
        }

        const generator = extractor.retrieve(this._counts.packets);

        while (true) {
            this._diagnostics.performance.start(PerformanceTrackerCategory.DEMO_PACKET_EXTRACTOR);

            const next = generator.next();

            this._diagnostics.performance.end(PerformanceTrackerCategory.DEMO_PACKET_EXTRACTOR);

            if (next.done) {
                break;
            }

            const packet = next.value;

            if (packet !== null) {
                this._counts.packets += 1;

                this._push(packet);
            } else if (extractor.tail.length > 0) {
                this._tail = extractor.tail;
            }
        }

        this._counts.bytes += buffer.length - this._tail.length;
        this._counts.chunks += 1;
    }
}

/**
 * @param {Uint8Array} header
 */
function validateStamp(header) {
    for (let i = 0; i < STAMP.length; i++) {
        if (header[i] !== STAMP[i]) {
            throw new Error('Invalid replay header: unexpected stamp');
        }
    }
}

export default DemoStreamPacketExtractor;
