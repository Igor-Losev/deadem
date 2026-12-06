const MAXIMUM_PACKET_SIZE_BYTES = 32 * 1024 * 1024;
const STAMP = new TextEncoder().encode('PBDEMS2\0');

/**
 * Constants of the demo container format.
 */
class DemoFormat {
    static get INITIAL_TICK() { return -1; }
    static get MAXIMUM_PACKET_SIZE_BYTES() { return MAXIMUM_PACKET_SIZE_BYTES; }
    static get REPLAY_HEADER_SIZE_BYTES() { return 16; }
    static get STAMP() { return STAMP; }
}

export default DemoFormat;
