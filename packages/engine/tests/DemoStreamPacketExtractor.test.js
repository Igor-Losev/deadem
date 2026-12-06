import Stream from 'node:stream';

import { describe, expect, test } from 'vitest';

import Logger from '../src/core/Logger.js';
import Pipeline from '../src/core/stream/Pipeline.node.js';
import WritableSink from '../src/core/stream/WritableSink.node.js';

import StreamConfiguration from '../src/configurations/StreamConfiguration.js';

import DemoFormat from '../src/data/DemoFormat.js';

import DemoPacketType from '../src/data/enums/DemoPacketType.js';
import DemoSource from '../src/data/enums/DemoSource.js';

import ParserDiagnostics from '../src/diagnostics/ParserDiagnostics.js';

import SchemaRegistry from '../src/schema/SchemaRegistry.js';

import DemoStreamPacketExtractor from '../src/stream/DemoStreamPacketExtractor.js';

import createDescriptors from './support/createDescriptors.js';

const CONFIGURATION = new StreamConfiguration();
const DIAGNOSTICS = new ParserDiagnostics(new SchemaRegistry(createDescriptors({ })), Logger.NOOP);

const FRAME = Uint8Array.from([ DemoPacketType.DEM_PACKET.id, 5, 3, 1, 2, 3 ]);
const PACKETS = [ [ DemoPacketType.DEM_PACKET.id, 5, [ 1, 2, 3 ] ] ];

function createReplay(stamp = DemoFormat.STAMP) {
    const replay = new Uint8Array(DemoFormat.REPLAY_HEADER_SIZE_BYTES + FRAME.length);

    replay.set(stamp, 0);
    replay.set(FRAME, DemoFormat.REPLAY_HEADER_SIZE_BYTES);

    return replay;
}

async function run(chunks, source = DemoSource.REPLAY) {
    const packets = [ ];
    const extractor = new DemoStreamPacketExtractor(CONFIGURATION, DIAGNOSTICS, source);

    await new Pipeline(Stream.Readable.from(chunks, { objectMode: true }), [ extractor ], new WritableSink(packet => packets.push(packet))).ready();

    return packets.map(packet => [ packet.getTypeId(), packet.tick.value, Array.from(packet.payload) ]);
}

describe('DemoStreamPacketExtractor', () => {
    describe('When the replay header is valid', () => {
        test('It should skip the header and extract packets from a single chunk', async () => {
            expect(await run([ createReplay() ])).toEqual(PACKETS);
        });

        test('It should skip the header split across small chunks', async () => {
            const replay = createReplay();

            expect(await run([ replay.subarray(0, 3), replay.subarray(3, 8), replay.subarray(8, 18), replay.subarray(18) ])).toEqual(PACKETS);
        });

        test('It should skip the header that fills the whole first chunk', async () => {
            const replay = createReplay();

            expect(await run([ replay.subarray(0, DemoFormat.REPLAY_HEADER_SIZE_BYTES), replay.subarray(DemoFormat.REPLAY_HEADER_SIZE_BYTES) ])).toEqual(PACKETS);
        });
    });

    describe('When the replay header is invalid', () => {
        test('It should reject an unexpected stamp', async () => {
            await expect(run([ createReplay(new TextEncoder().encode('HL2DEMO\0')) ])).rejects.toThrow('Invalid replay header: unexpected stamp');
        });

        test.each([
            [ 'an empty stream', [ ], 0 ],
            [ 'a stream shorter than the header', [ DemoFormat.STAMP ], 8 ],
            [ 'a stream shorter than the header in several chunks', [ DemoFormat.STAMP.subarray(0, 3), DemoFormat.STAMP.subarray(3) ], 8 ]
        ])('It should reject %s', async (_, chunks, length) => {
            await expect(run(chunks)).rejects.toThrow(`Invalid replay header: expected [ 16 ] bytes, got [ ${length} ]`);
        });
    });

    describe('When the source is a broadcast', () => {
        test('It should not expect a header', async () => {
            expect(await run([ ], DemoSource.HTTP_BROADCAST)).toEqual([ ]);
        });
    });
});
