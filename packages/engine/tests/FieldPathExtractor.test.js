import { describe, expect, test } from 'vitest';

import BitReader from '../src/core/BitReader.js';

import FieldPathExtractor from '../src/extractors/FieldPathExtractor.js';

describe('FieldPathExtractor.allIds()', () => {
    test('It should throw when field path count exceeds the maximum', () => {
        const zeros = new Uint8Array(10000);
        const extractor = new FieldPathExtractor(new BitReader(zeros));

        expect(() => extractor.allIds()).toThrow('Entity field path count exceeds maximum');
    });

    test('It should throw on a truncated trailing Huffman code', () => {
        const reader = new BitReader(new Uint8Array([ 0xFF ]));

        reader.move(6);

        expect(() => new FieldPathExtractor(reader).allIds()).toThrow('Truncated field path Huffman code');
    });
});
