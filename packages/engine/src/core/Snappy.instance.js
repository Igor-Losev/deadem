import snappy from 'snappyjs';

const MAXIMUM_UNCOMPRESSED_SIZE_BYTES = 64 * 1024 * 1024;

class Snappy {
    constructor() {

    }

    static instance = new Snappy();

    /**
     * @public
     * @param {Uint8Array} buffer
     * @returns {Uint8Array}
     */
    compress(buffer) {
        return snappy.compress(buffer);
    }

    /**
     * @public
     * @param {Uint8Array} buffer
     * @returns {Uint8Array}
     */
    decompress(buffer) {
        return snappy.uncompress(buffer, MAXIMUM_UNCOMPRESSED_SIZE_BYTES);
    }
}

export default Snappy.instance;
