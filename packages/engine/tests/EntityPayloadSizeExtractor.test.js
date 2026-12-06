import { describe, expect, test } from 'vitest';

import EntityPayloadSizeExtractor from '../src/extractors/EntityPayloadSizeExtractor.js';

describe('EntityPayloadSizeExtractor.retrieve()', () => {
    test('It should decode unsigned 32-bit payload sizes', () => {
        const bytes = new Uint8Array([ 0x05, 0x80, 0x01, 0xFF, 0xFF, 0xFF, 0xFF, 0x0F ]);

        expect(Array.from(new EntityPayloadSizeExtractor(bytes).retrieve())).toEqual([ 5, 128, 0xFFFFFFFF ]);
    });
});
