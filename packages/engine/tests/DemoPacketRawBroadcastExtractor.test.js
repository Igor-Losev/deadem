import { describe, expect, test } from 'vitest';

import BitWriter from '../src/core/BitWriter.js';

import DemoFormat from '../src/data/DemoFormat.js';

import DemoPacketRawBroadcastExtractor from '../src/extractors/DemoPacketRawBroadcastExtractor.js';

function encodeBroadcastHeader(type, tick, frame) {
    const writer = new BitWriter(14);

    writer.writeUVarInt32(type >>> 0);
    writer.writeUInt32(tick >>> 0);
    writer.writeUInt8(0);
    writer.writeUInt32(frame >>> 0);

    return writer.getBuffer();
}

describe('DemoPacketRawBroadcastExtractor', () => {
    describe('When packet header fields are out of bounds', () => {
        test('It should reject a packet size above the maximum', () => {
            const size = DemoFormat.MAXIMUM_PACKET_SIZE_BYTES + 1;
            const bytes = encodeBroadcastHeader(1, 0, size);

            expect(() => Array.from(new DemoPacketRawBroadcastExtractor(bytes).retrieve(0))).toThrow(`Invalid packet size [ ${size} ] bytes`);
        });

        test('It should reject a negative packet type', () => {
            const bytes = encodeBroadcastHeader(-1, 0, 0);

            expect(() => Array.from(new DemoPacketRawBroadcastExtractor(bytes).retrieve(0))).toThrow('Invalid packet type [ -1 ]');
        });
    });
});
