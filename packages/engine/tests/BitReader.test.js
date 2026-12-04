import { describe, expect, test } from 'vitest';

import BitReader from '../src/core/BitReader.js';

describe('BitReader.read()', () => {
    describe('When reading chunks [ 6, 4, 3, 1, 2 ] from [ 0x51, 0x85 ]', () => {
        test('It should return [ 17, 5, 1, 0, 2 ]', () => {
            const buffer = new Uint8Array([ 0x51, 0x85 ]);

            const reader = new BitReader(buffer);

            expect(reader.read(6)[0]).toBe(17);
            expect(reader.read(4)[0]).toBe(5);
            expect(reader.read(3)[0]).toBe(1);
            expect(reader.read(1)[0]).toBe(0);
            expect(reader.read(2)[0]).toBe(2);
        });
    });

    describe('When reading chunks [ 10, 6 ] from [ 0x51, 0x85 ]', () => {
        test('It should return [ 337, 33 ]', () => {
            const buffer = new Uint8Array([ 0x51, 0x85 ]);

            const reader = new BitReader(buffer);

            const first = reader.read(10);

            expect(first[0] | (first[1] << 8)).toBe(337);

            expect(reader.read(6)[0]).toBe(33);
        });
    });

    describe('When reading chunks [ 3, 11, 2 ] from [ 0xd4, 0x8d ]', () => {
        test('It should return [ 4, 442, 2 ]', () => {
            const buffer = new Uint8Array([ 0xd4, 0x8d ]);

            const reader = new BitReader(buffer);

            expect(reader.read(3)[0]).toBe(4);

            const middle = reader.read(11);

            expect(middle[0] | (middle[1] << 8)).toBe(442);

            expect(reader.read(2)[0]).toBe(2);
        });
    });
});

describe('BitReader.readBit()', () => {
    describe('When reading bits from [ 0x8b ]', () => {
        test('It should return [ 1, 1, 0, 1, 0, 0, 0, 1 ]', () => {
            const buffer = new Uint8Array([ 0x8b ]);

            const reader = new BitReader(buffer);

            const expected = [ true, true, false, true, false, false, false, true ];

            expected.forEach((result) => {
                const value = reader.readBit();

                expect(value).toBe(result);
            });
        });
    });
});

describe('BitReader.readBitsAsUInt()', () => {
    describe('When reading 1 to 31 bits from every bit offset', () => {
        test('It should return the same bits as readBit()', () => {
            const buffer = new Uint8Array([ 0x8b, 0x51, 0xd4, 0xff, 0x35 ]);

            for (let offset = 0; offset < 8; offset++) {
                for (let length = 1; length <= 31; length++) {
                    const reader = new BitReader(buffer);
                    const bitByBit = new BitReader(buffer);

                    reader.move(offset);
                    bitByBit.move(offset);

                    let expected = 0;

                    for (let i = 0; i < length; i++) {
                        expected += bitByBit.readBit() ? 2 ** i : 0;
                    }

                    expect(reader.readBitsAsUInt(length)).toBe(expected);
                    expect(reader.getReadCount()).toBe(offset + length);
                }
            }
        });
    });
});

describe('BitReader.readFloat32()', () => {
    const isNegativeZero = x => x === 0 && (1 / x) === -Infinity;
    const isPositiveZero = x => x === 0 && (1 / x) === +Infinity;

    const buffer = new Uint8Array([
        0x00, 0x00, 0x00, 0x00, // 0.0
        0x00, 0x00, 0x00, 0x80, // -0.0
        0x00, 0x00, 0x80, 0x3f, // 1.0
        0xdb, 0x0f, 0x49, 0x40, // 3.1415927
        0xff, 0xff, 0x7f, 0x7f  // 3.4028234663852886e+38
    ]);

    const reader = new BitReader(buffer);

    describe('When reading float from [ 0x00, 0x00, 0x00, 0x00 ]', () => {
        test('It should return a positive zero 0.0', () => {
            const value = reader.readFloat32();

            expect(value).toBeCloseTo(0.0, 5);
            expect(isPositiveZero(value)).toBe(true);
        });
    });

    describe('When reading float from [ 0x00, 0x00, 0x00, 0x80 ]', () => {
        test('It should return a negative zero -0.0', () => {
            const value = reader.readFloat32();

            expect(value).toBeCloseTo(-0.0, 5);
            expect(isNegativeZero(value)).toBe(true);
        });
    });

    describe('When reading float from [ 0x00, 0x00, 0x80, 0x3f ]', () => {
        test('It should return 1.0', () => {
            const value = reader.readFloat32();

            expect(value).toBeCloseTo(1.0, 5);
        });
    });

    describe('When reading float from [ 0xdb, 0x0f, 0x49, 0x40 ]', () => {
        test('It should return 3.1415927', () => {
            const value = reader.readFloat32();

            expect(value).toBeCloseTo(3.1415927, 5);
        });
    });

    describe('When reading float from [ 0xff, 0xff, 0x7f, 0x7f ]', () => {
        test('It should return 3.4028234663852886e+38', () => {
            const value = reader.readFloat32();

            expect(value).toBeCloseTo(3.4028234663852886e+38, 5);
        });
    });
});

describe('BitReader.readVarInt32()', () => {
    const buffer = new Uint8Array([
        0x7f,
        0x81, 0x7f,
        0xf0, 0xf0, 0xf0, 0xf0, 0x7f,
        0xa0, 0xa1, 0xc7, 0xdf, 0x08
    ]);

    const reader = new BitReader(buffer);

    describe('When reading Int32 from [ 0x7f ]', () => {
        test('It should return -64', () => {
            const value = reader.readVarInt32();

            expect(value).toBe(-64);
        });
    });

    describe('When reading Int32 from [ 0x81, 0x7f ]', () => {
        test('It should return -8129', () => {
            const value = reader.readVarInt32();

            expect(value).toBe(-8129);
        });
    });

    describe('When reading Int32 from [ 0xf0, 0xf0, 0xf0, 0xf0, 0x7f ]', () => {
        test('It should return 2131631160', () => {
            const value = reader.readVarInt32();

            expect(value).toBe(2131631160);
        });
    });

    describe('When reading Int32 from [ 0xa0, 0xa1, 0xc7, 0xdf, 0x08 ]', () => {
        test('It should return 1173940304', () => {
            const value = reader.readVarInt32();

            expect(value).toBe(1173940304);
        });
    });
});

describe('BitReader.readVarInt64()', () => {
    const buffer = new Uint8Array([
        0x7f,
        0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0x01
    ]);

    const reader = new BitReader(buffer);

    describe('When reading Int64 from [ 0x7f ]', () => {
        test('It should return -64n', () => {
            const value = reader.readVarInt64();

            expect(value).toBe(-64n);
        });
    });

    describe('When reading Int64 from [ 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0x01 ]', () => {
        test('It should return -9223372036854775808n', () => {
            const value = reader.readVarInt64();

            expect(value).toBe(-9223372036854775808n);
        });
    });
});

describe('BitReader.readUVarInt32()', () => {
    const buffer = new Uint8Array([
        0x7f,
        0x81, 0x7f,
        0xff, 0xff, 0xff, 0xff, 0x7f
    ]);

    const reader = new BitReader(buffer);

    describe('When reading UInt32 from [ 0x7f ]', () => {
        test('It should return 127', () => {
            const value = reader.readUVarInt32();

            expect(value).toBe(127);
        });
    });

    describe('When reading UInt32 from [ 0x81, 0x7f ]', () => {
        test('It should return 16257', () => {
            const value = reader.readUVarInt32();

            expect(value).toBe(16257);
        });
    });

    describe('When reading UInt32 from [ 0xff, 0xff, 0xff, 0xff, 0x7f ]', () => {
        test('It should return 4294967295', () => {
            const value = reader.readUVarInt32();

            expect(value).toBe(4294967295);
        });
    });
});

describe('BitReader.readUVarInt64()', () => {
    const buffer = new Uint8Array([
        0x7f,
        0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0x01
    ]);

    const reader = new BitReader(buffer);

    describe('When reading UInt64 from [ 0x7f ]', () => {
        test('It should return 127n', () => {
            const value = reader.readUVarInt64();

            expect(value).toBe(127n);
        });
    });

    describe('When reading UInt64 from [ 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0x01 ]', () => {
        test('It should return 18446744073709551615n', () => {
            const value = reader.readUVarInt64();

            expect(value).toBe(18446744073709551615n);
        });
    });
});
