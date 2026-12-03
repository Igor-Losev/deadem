import { describe, expect, test } from 'vitest';

import MessagePacketRawExtractor from '../src/extractors/MessagePacketRawExtractor.js';

describe('MessagePacketRawExtractor.all()', () => {
    test('It should throw when a message header overruns the buffer instead of emitting a phantom zero-size message', () => {
        const extractor = new MessagePacketRawExtractor(new Uint8Array([ 0x3F ]));

        expect(() => extractor.all()).toThrow('Message packet header overran buffer');
    });
});
