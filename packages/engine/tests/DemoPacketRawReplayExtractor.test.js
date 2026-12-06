import { describe, expect, test } from 'vitest';

import BitWriter from '../src/core/BitWriter.js';

import DemoFormat from '../src/data/DemoFormat.js';

import DemoPacketRawReplayExtractor from '../src/extractors/DemoPacketRawReplayExtractor.js';

function encodeHeader(type, tick, frame) {
    const writer = new BitWriter(15);

    writer.writeUVarInt32(type >>> 0);
    writer.writeUVarInt32(tick >>> 0);
    writer.writeUVarInt32(frame >>> 0);

    return writer.getBuffer();
}

describe('DemoPacketRawReplayExtractor', () => {
    describe('When packet header fields are out of bounds', () => {
        test('It should reject a negative packet size instead of looping forever', () => {
            const bytes = encodeHeader(1, 0, -7);

            expect(() => Array.from(new DemoPacketRawReplayExtractor(bytes).retrieve(0))).toThrow('Invalid packet size [ -7 ] bytes');
        });

        test('It should reject a packet size above the maximum', () => {
            const size = DemoFormat.MAXIMUM_PACKET_SIZE_BYTES + 1;
            const bytes = encodeHeader(1, 0, size);

            expect(() => Array.from(new DemoPacketRawReplayExtractor(bytes).retrieve(0))).toThrow(`Invalid packet size [ ${size} ] bytes`);
        });

        test('It should reject a negative packet type', () => {
            const bytes = encodeHeader(-1, 0, 0);

            expect(() => Array.from(new DemoPacketRawReplayExtractor(bytes).retrieve(0))).toThrow('Invalid packet type [ -1 ]');
        });
    });
});
