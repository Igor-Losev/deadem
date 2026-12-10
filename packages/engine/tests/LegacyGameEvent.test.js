import { create, toBinary } from '@bufbuild/protobuf';
import { describe, expect, test } from 'vitest';

import ProtoDecoder from '../src/core/proto/ProtoDecoder.js';

import LegacyGameEvent from '../src/data/LegacyGameEvent.js';
import LegacyGameEventDescriptor from '../src/data/LegacyGameEventDescriptor.js';

import LegacyGameEventKeyType from '../src/data/enums/LegacyGameEventKeyType.js';

import createDescriptors from './support/createDescriptors.js';

const schema = createDescriptors({
    TestEvent: [ [ 'eventid', 2, 'int32' ], [ 'keys', 3, 'TestKey', true ], [ 'server_tick', 4, 'int32' ] ],
    TestKey: [
        [ 'type', 1, 'int32' ],
        [ 'val_string', 2, 'string' ],
        [ 'val_float', 3, 'float' ],
        [ 'val_long', 4, 'int32' ],
        [ 'val_short', 5, 'int32' ],
        [ 'val_byte', 6, 'int32' ],
        [ 'val_bool', 7, 'bool' ],
        [ 'val_uint64', 8, 'uint64' ]
    ]
}).getMessage('TestEvent');
const decoder = ProtoDecoder.fromDescriptor(schema);

function decodeMessage(fields) {
    return decoder.decode(toBinary(schema, create(schema, fields)));
}

describe('LegacyGameEvent', () => {
    test.each([
        [ 'string', { type: 1, valString: 'glock' }, 'glock' ],
        [ 'float', { type: 2, valFloat: 1.5 }, 1.5 ],
        [ 'long', { type: 3, valLong: -123456 }, -123456 ],
        [ 'negative short', { type: 4, valShort: -411041406 }, -411041406 ],
        [ 'short above 16 bits', { type: 4, valShort: 65536 }, 65536 ],
        [ 'negative byte', { type: 5, valByte: -1 }, -1 ],
        [ 'bool', { type: 6, valBool: false }, false ],
        [ 'omitted bool', { type: 6 }, false ],
        [ 'uint64', { type: 7, valUint64: 18446744073709551615n }, 18446744073709551615n ],
        [ 'missing pawn', { type: 8, valLong: -1 }, 16777215 ],
        [ 'world pawn', { type: 8, valLong: 0 }, 0 ],
        [ 'maximum network pawn handle', { type: 8, valLong: 0x01FFBFFF }, 16777215 ],
        [ 'pawn handle from CS2 2026 weapon_fire', { type: 8, valLong: -14745464 }, 9404552 ],
        [ 'missing player slot', { type: 9, valShort: 65535 }, 65535 ],
        [ 'unknown type', { type: 10, valLong: 123 }, null ]
    ])('It should decode a %s value', (_, key, expected) => {
        const descriptor = new LegacyGameEventDescriptor(1, 'test_event', [
            { name: 'value', type: LegacyGameEventKeyType.getById(key.type) }
        ]);

        const event = LegacyGameEvent.fromMessage(descriptor, decodeMessage({ keys: [ key ] }));

        expect(event.values).toEqual({ value: expected });
    });

    test('It should use descriptor names and message key types', () => {
        const descriptor = new LegacyGameEventDescriptor(1, 'test_event', [
            { name: 'first', type: LegacyGameEventKeyType.STRING },
            { name: '__proto__', type: LegacyGameEventKeyType.STRING }
        ]);
        const message = decodeMessage({ keys: [ { type: 3, valLong: 42 }, { type: 1, valString: 'value' } ] });

        const event = LegacyGameEvent.fromMessage(descriptor, message);

        expect(event.descriptor).toBe(descriptor);
        expect(event.name).toBe('test_event');
        expect(event.values.first).toBe(42);
        expect(Object.hasOwn(event.values, '__proto__')).toBe(true);
        expect(event.values.__proto__).toBe('value');
        expect(Object.getPrototypeOf(event.values)).toBe(Object.prototype);
    });

    test('It should distinguish a server tick of zero from an omitted server tick', () => {
        const descriptor = new LegacyGameEventDescriptor(1, 'test_event', [ ]);

        expect(LegacyGameEvent.fromMessage(descriptor, decodeMessage({ })).serverTick).toBeNull();
        expect(LegacyGameEvent.fromMessage(descriptor, decodeMessage({ serverTick: 0 })).serverTick).toBe(0);
        expect(LegacyGameEvent.fromMessage(descriptor, decodeMessage({ serverTick: 18 })).serverTick).toBe(18);
    });

    test('It should reject a key count that differs from the descriptor', () => {
        const descriptor = new LegacyGameEventDescriptor(1, 'test_event', [
            { name: 'value', type: LegacyGameEventKeyType.LONG }
        ]);
        const key = { type: 3, valLong: 42 };

        expect(() => LegacyGameEvent.fromMessage(descriptor, decodeMessage({ keys: [ ] })))
            .toThrow('Legacy game event [ test_event ] has [ 0 ] keys, expected [ 1 ]');
        expect(() => LegacyGameEvent.fromMessage(descriptor, decodeMessage({ keys: [ key, key ] })))
            .toThrow('Legacy game event [ test_event ] has [ 2 ] keys, expected [ 1 ]');
    });
});
