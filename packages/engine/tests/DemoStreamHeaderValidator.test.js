import Stream from 'node:stream';

import { describe, expect, test } from 'vitest';

import Pipeline from '../src/core/stream/Pipeline.node.js';
import WritableSink from '../src/core/stream/WritableSink.node.js';

import StreamConfiguration from '../src/configurations/StreamConfiguration.js';

import DemoFormat from '../src/data/DemoFormat.js';

import DemoStreamHeaderValidator from '../src/stream/DemoStreamHeaderValidator.js';

const CONFIGURATION = new StreamConfiguration();

function createReplayHeader() {
    const header = new Uint8Array(DemoFormat.REPLAY_HEADER_SIZE_BYTES);

    header.set(DemoFormat.STAMP, 0);

    return header;
}

async function run(chunks) {
    const output = [ ];
    const validator = new DemoStreamHeaderValidator(CONFIGURATION);
    const sink = new WritableSink((chunk) => {
        output.push(...chunk);
    }, CONFIGURATION.streamHighWaterMark);

    await new Pipeline(Stream.Readable.from(chunks, { objectMode: true }), [ validator ], sink).ready();

    return Uint8Array.from(output);
}

describe('DemoStreamHeaderValidator', () => {
    describe('When the replay header is valid', () => {
        test('It should strip the header and forward the payload from a single chunk', async () => {
            const payload = new Uint8Array([ 1, 2, 3, 4 ]);
            const full = Uint8Array.from([ ...createReplayHeader(), ...payload ]);

            expect(await run([ full ])).toEqual(payload);
        });

        test('It should strip the header when split across multiple small chunks', async () => {
            const payload = new Uint8Array([ 10, 20, 30, 40 ]);
            const full = Uint8Array.from([ ...createReplayHeader(), ...payload ]);

            const result = await run([
                full.subarray(0, 3),
                full.subarray(3, 8),
                full.subarray(8, 18),
                full.subarray(18)
            ]);

            expect(result).toEqual(payload);
        });
    });

    describe('When the replay header is invalid', () => {
        test('It should reject an unexpected stamp', async () => {
            const invalid = new Uint8Array(DemoFormat.REPLAY_HEADER_SIZE_BYTES);

            invalid.set(new TextEncoder().encode('HL2DEMO\0'), 0);

            await expect(run([ invalid ])).rejects.toThrow('Invalid replay header: unexpected stamp');
        });

        test.each([
            [ 'an empty stream', [ ], 0 ],
            [ 'a stream shorter than the header', [ DemoFormat.STAMP ], 8 ]
        ])('It should reject %s', async (_, chunks, length) => {
            await expect(run(chunks)).rejects.toThrow(`Invalid replay header: expected [ 16 ] bytes, got [ ${length} ]`);
        });
    });
});
