import { describe, expect, test } from 'vitest';

import BitReader from '../src/core/BitReader.js';

import FieldPathRegistry from '../src/data/fields/path/FieldPathRegistry.js';

import FieldPathExtractor from '../src/extractors/FieldPathExtractor.js';

describe('FieldPathExtractor.allIds()', () => {
    test('It should throw when field path count exceeds the maximum', () => {
        const zeros = new Uint8Array(10000);
        const extractor = new FieldPathExtractor(new BitReader(zeros));

        expect(() => extractor.allIds(new FieldPathRegistry())).toThrow('Entity field path count exceeds maximum');
    });
});
