import { describe, expect, test } from 'vitest';

import EntityPayloadSizeExtractor from '../src/extractors/EntityPayloadSizeExtractor.js';

describe('EntityPayloadSizeExtractor.retrieve()', () => {
    test('It should decode unsigned 32-bit payload sizes', () => {
        const bytes = new Uint8Array([ 0x05, 0x80, 0x01, 0xFF, 0xFF, 0xFF, 0xFF, 0x0F ]);

        expect(Array.from(new EntityPayloadSizeExtractor(bytes).retrieve())).toEqual([ 5, 128, 0xFFFFFFFF ]);
    });

    test.each([
        [ 'a truncated varint', [ 0x80 ], 'Unexpected end of serializedEntities buffer' ],
        [ 'an overflowing 5th byte', [ 0xFF, 0xFF, 0xFF, 0xFF, 0x10 ], 'overflows 32 bits' ],
        [ 'a 6-byte varint', [ 0xFF, 0xFF, 0xFF, 0xFF, 0x80, 0x01 ], 'overflows 32 bits' ]
    ])('It should throw on %s', (_, bytes, message) => {
        expect(() => Array.from(new EntityPayloadSizeExtractor(Uint8Array.from(bytes)).retrieve())).toThrow(message);
    });
});
