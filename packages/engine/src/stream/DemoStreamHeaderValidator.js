import Assert from '../core/Assert.js';

import Transform from '#core/stream/Transform.js';

import StreamConfiguration from '../configurations/StreamConfiguration.js';

import DemoFormat from '../data/DemoFormat.js';

const HEADER_SIZE_BYTES = DemoFormat.REPLAY_HEADER_SIZE_BYTES;
const STAMP = DemoFormat.STAMP;

/**
 * Validates the replay stamp and strips the container header from the byte stream.
 */
class DemoStreamHeaderValidator extends Transform {
    /** @private */
    _buffer = new Uint8Array(HEADER_SIZE_BYTES);

    /** @private */
    _offset = 0;

    /** @private */
    _validated = false;

    /**
     * @public
     * @constructor
     * @param {StreamConfiguration} configuration
     */
    constructor(configuration) {
        super(configuration.streamHighWaterMark);

        Assert.isTrue(configuration instanceof StreamConfiguration, 'Invalid configuration: expected an instance of StreamConfiguration');
    }

    /**
     * @protected
     * @returns {Promise<void>}
     */
    async _finalize() {
        if (!this._validated) {
            throw new Error(`Invalid replay header: expected [ ${HEADER_SIZE_BYTES} ] bytes, got [ ${this._offset} ]`);
        }
    }

    /**
     * @protected
     * @param {Uint8Array} chunk
     */
    async _handle(chunk) {
        if (this._validated) {
            this._push(chunk);

            return;
        }

        const needed = HEADER_SIZE_BYTES - this._offset;
        const taken = Math.min(needed, chunk.length);

        if (taken > 0) {
            this._buffer.set(chunk.subarray(0, taken), this._offset);
            this._offset += taken;
        }

        if (this._offset < HEADER_SIZE_BYTES) {
            return;
        }

        validateStamp(this._buffer);

        this._validated = true;

        if (chunk.length > taken) {
            this._push(chunk.subarray(taken));
        }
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

export default DemoStreamHeaderValidator;
