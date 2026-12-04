import { describe, expect, test, vi } from 'vitest';

import BitWriter from '../src/core/BitWriter.js';

import DemoPacket from '../src/data/DemoPacket.js';
import MessagePacket from '../src/data/MessagePacket.js';

import DemoPacketType from '../src/data/enums/DemoPacketType.js';
import MessagePacketType from '../src/data/enums/MessagePacketType.js';

import PacketCodec from '../src/schema/PacketCodec.js';

import PlayerPacketIndexBuilder from '../src/player/PlayerPacketIndexBuilder.js';

let nextSequence = 0;

/**
 * Creates a mock packet with the minimal interface required by PlayerPacketIndex.
 *
 * @param {number} tick
 * @param {number} [typeId=7] - DEM_Packet by default.
 */
function createPacket(tick, typeId = DemoPacketType.DEM_PACKET.id) {
    return {
        sequence: nextSequence++,
        tick: { value: tick },
        getTypeId: () => typeId,
        is: type => type.id === typeId
    };
}

/**
 * Creates a codec stub that returns predetermined answers for each packet.
 *
 * @param {Map<object, {isBootstrap?: boolean, demoPacket?: DemoPacket}>} answers
 */
function createCodec(answers = new Map()) {
    const stub = Object.create(PacketCodec.prototype);

    stub.getIsBootstrap = packet => answers.get(packet)?.isBootstrap === true;
    stub.decodeDemoPacketRaw = vi.fn((packet) => {
        const answer = answers.get(packet);

        if (answer?.demoPacket !== undefined) {
            return answer.demoPacket;
        }

        const type = DemoPacketType.getById(packet.getTypeId());

        if (type === DemoPacketType.DEM_STRING_TABLES) {
            return new DemoPacket(packet.sequence, type, packet.tick.value, { tables: [ ] });
        }

        if (type === DemoPacketType.DEM_PACKET || type === DemoPacketType.DEM_SIGNON_PACKET) {
            return new DemoPacket(packet.sequence, type, packet.tick.value, { messagePackets: [ ], stringTables: null });
        }

        return null;
    });

    return stub;
}

/**
 * Encodes string table entries in Source 2 bit format.
 *
 * @param {Array<[ number, string|null, Array<number>|null ]>} entries
 * @returns {Uint8Array}
 */
function encodeEntries(entries) {
    const writer = new BitWriter(256);

    let previous = -1;

    for (const [ index, key, value ] of entries) {
        if (index === previous + 1) {
            writer.writeBitsAsUInt(1, 1);
        } else {
            writer.writeBitsAsUInt(0, 1);
            writer.writeUVarInt32(index - previous - 2);
        }

        previous = index;

        if (key !== null) {
            writer.writeBitsAsUInt(1, 1);
            writer.writeBitsAsUInt(0, 1);
            writer.writeBytes(new TextEncoder().encode(key));
            writer.writeUInt8(0);
        } else {
            writer.writeBitsAsUInt(0, 1);
        }

        if (value !== null) {
            writer.writeBitsAsUInt(1, 1);
            writer.writeUVarInt(value.length);
            writer.writeBytes(Uint8Array.from(value));
        } else {
            writer.writeBitsAsUInt(0, 1);
        }
    }

    return writer.getBuffer();
}

/**
 * Creates a `DEM_STRING_TABLES` decoded packet.
 *
 * @param {object} packet
 * @param {Array<{ tableName: string, tableFlags?: number, items: Array<{ str: string, data?: Uint8Array }> }>} tables
 * @returns {DemoPacket}
 */
function createStringTablesPacket(packet, tables) {
    return new DemoPacket(packet.sequence, DemoPacketType.DEM_STRING_TABLES, packet.tick.value, {
        tables: tables.map(table => ({ tableFlags: 0, ...table }))
    });
}

/**
 * Creates a `DEM_PACKET` containing string table messages.
 *
 * @param {object} packet
 * @param {Array<MessagePacket>} messagePackets
 * @returns {DemoPacket}
 */
function createMessageDemoPacket(packet, messagePackets) {
    const type = DemoPacketType.getById(packet.getTypeId());

    return new DemoPacket(packet.sequence, type, packet.tick.value, { messagePackets, stringTables: null });
}

/**
 * @param {PacketCodec} codec
 * @param {Array<object>} packets
 */
function buildIndex(codec, packets) {
    const builder = new PlayerPacketIndexBuilder(codec);

    packets.forEach(packet => builder.add(packet));

    return builder.build();
}

/**
 * Creates an index from a flat list of [tick, ...] values.
 * Each tick produces one DEM_Packet (typeId=7).
 */
function createIndex(ticks) {
    return buildIndex(createCodec(), ticks.map(t => createPacket(t)));
}

describe('PlayerPacketIndex', () => {
    describe('getTickPosition', () => {
        test('It should return the position of an existing tick', () => {
            const index = createIndex([ 100, 200, 200, 300 ]);

            expect(index.getTickPosition(100)).toBe(0);
            expect(index.getTickPosition(200)).toBe(1);
            expect(index.getTickPosition(300)).toBe(2);
        });

        test('It should return -1 for a non-existing tick', () => {
            const index = createIndex([ 100, 200, 300 ]);

            expect(index.getTickPosition(150)).toBe(-1);
            expect(index.getTickPosition(0)).toBe(-1);
            expect(index.getTickPosition(400)).toBe(-1);
        });
    });

    describe('advance', () => {
        test('It should return the next tick, count, and position', () => {
            const index = createIndex([ 100, 200, 200, 300 ]);

            const result = index.advance(0);

            expect(result).toEqual({ tick: 200, count: 2, position: 1 });
        });

        test('It should return correct count for single-packet tick', () => {
            const index = createIndex([ 100, 200, 300 ]);

            const result = index.advance(0);

            expect(result).toEqual({ tick: 200, count: 1, position: 1 });
        });

        test('It should return null at the last position', () => {
            const index = createIndex([ 100, 200, 300 ]);

            expect(index.advance(2)).toBe(null);
        });

        test('It should walk through all ticks sequentially', () => {
            const index = createIndex([ 10, 10, 20, 30, 30, 30, 40 ]);

            const ticks = [];
            let pos = 0;

            while (true) {
                const next = index.advance(pos);

                if (next === null) {
                    break;
                }

                ticks.push({ tick: next.tick, count: next.count });
                pos = next.position;
            }

            expect(ticks).toEqual([
                { tick: 20, count: 1 },
                { tick: 30, count: 3 },
                { tick: 40, count: 1 }
            ]);
        });
    });

    describe('retreat', () => {
        test('It should return the previous tick and position', () => {
            const index = createIndex([ 100, 200, 300 ]);

            const result = index.retreat(2);

            expect(result).toEqual({ tick: 200, position: 1 });
        });

        test('It should return null at position 0', () => {
            const index = createIndex([ 100, 200, 300 ]);

            expect(index.retreat(0)).toBe(null);
        });

        test('It should walk back through all ticks', () => {
            const index = createIndex([ 10, 20, 30, 40 ]);

            const ticks = [];
            let pos = 3;

            while (true) {
                const prev = index.retreat(pos);

                if (prev === null) {
                    break;
                }

                ticks.push(prev.tick);
                pos = prev.position;
            }

            expect(ticks).toEqual([ 30, 20, 10 ]);
        });
    });

    describe('advance + retreat roundtrip', () => {
        test('It should return to the original position', () => {
            const index = createIndex([ 100, 200, 300, 400 ]);

            const fwd = index.advance(1);
            const back = index.retreat(fwd.position);

            expect(back.position).toBe(1);
            expect(back.tick).toBe(200);
        });
    });

    describe('getSeekPlan', () => {
        test('It should return the [from, to) range covering the tick', () => {
            const packets = [
                createPacket(100, DemoPacketType.DEM_FULL_PACKET.id),
                createPacket(200),
                createPacket(200),
                createPacket(300)
            ];

            const index = buildIndex(createCodec(), packets);

            const plan = index.getSeekPlan(200);

            expect(plan.from).toBe(0);
            expect(plan.to).toBe(3);
            expect(plan.bootstrap).toEqual([ ]);
            expect(plan.stringTables).toEqual([ ]);
        });

        test('It should include the final packet when seeking to the last tick', () => {
            const packets = [
                createPacket(100, DemoPacketType.DEM_FULL_PACKET.id),
                createPacket(200),
                createPacket(300)
            ];

            const index = buildIndex(createCodec(), packets);

            const plan = index.getSeekPlan(300);

            expect(plan.from).toBe(0);
            expect(plan.to).toBe(3);
        });

        test('It should accumulate string tables from the packet chain for each keyframe', () => {
            const packets = [
                createPacket(-1, DemoPacketType.DEM_SIGNON_PACKET.id),
                createPacket(100, DemoPacketType.DEM_FULL_PACKET.id),
                createPacket(150),
                createPacket(200, DemoPacketType.DEM_FULL_PACKET.id),
                createPacket(250)
            ];

            const createMessage = new MessagePacket(MessagePacketType.SVC_CREATE_STRING_TABLE, {
                name: 'instancebaseline',
                numEntries: 1,
                userDataFixedSize: false,
                userDataSizeBits: 0,
                flags: 0,
                stringData: encodeEntries([ [ 0, '1', [ 10 ] ] ]),
                dataCompressed: false,
                usingVarintBitcounts: true
            });

            const updateMessage = new MessagePacket(MessagePacketType.SVC_UPDATE_STRING_TABLE, {
                tableId: 0,
                numChangedEntries: 1,
                stringData: encodeEntries([ [ 1, '2', [ 20 ] ] ])
            });

            const stub = createCodec(new Map([
                [ packets[0], { isBootstrap: true, demoPacket: createMessageDemoPacket(packets[0], [ createMessage ]) } ],
                [ packets[2], { demoPacket: createMessageDemoPacket(packets[2], [ updateMessage ]) } ]
            ]));

            const index = buildIndex(stub, packets);

            const firstPlan = index.getSeekPlan(150);
            const secondPlan = index.getSeekPlan(250);

            expect(firstPlan.from).toBe(1);
            expect(firstPlan.stringTables).toHaveLength(1);
            expect(firstPlan.stringTables[0].getEntries().map(entry => [ entry.key, Array.from(entry.value) ])).toEqual([
                [ '1', [ 10 ] ]
            ]);

            expect(secondPlan.from).toBe(3);
            expect(secondPlan.stringTables).toHaveLength(1);
            expect(secondPlan.stringTables[0].getEntries().map(entry => [ entry.key, Array.from(entry.value) ])).toEqual([
                [ '1', [ 10 ] ],
                [ '2', [ 20 ] ]
            ]);
        });

        test('It should ignore string tables embedded in DEM_FULL_PACKET', () => {
            const packets = [
                createPacket(-1, DemoPacketType.DEM_STRING_TABLES.id),
                createPacket(100, DemoPacketType.DEM_FULL_PACKET.id),
                createPacket(200)
            ];

            const stub = createCodec(new Map([
                [ packets[0], {
                    isBootstrap: true,
                    demoPacket: createStringTablesPacket(packets[0], [
                        { tableName: 'instancebaseline', items: [ { str: '1', data: Uint8Array.from([ 1 ]) } ] }
                    ])
                } ],
                [ packets[1], {
                    demoPacket: new DemoPacket(packets[1].sequence, DemoPacketType.DEM_FULL_PACKET, 100, {
                        messagePackets: [ ],
                        stringTables: {
                            tables: [
                                { tableName: 'instancebaseline', items: [ { str: '999', data: Uint8Array.from([ 9 ]) } ] }
                            ]
                        }
                    })
                } ]
            ]));

            const index = buildIndex(stub, packets);
            const plan = index.getSeekPlan(200);

            expect(stub.decodeDemoPacketRaw).not.toHaveBeenCalledWith(packets[1], expect.anything());
            expect(plan.stringTables).toHaveLength(1);
            expect(plan.stringTables[0].getEntries().map(entry => entry.key)).toEqual([ '1' ]);
        });

        test('It should return null stringTables when there are no keyframes', () => {
            const index = createIndex([ 100, 200 ]);

            const plan = index.getSeekPlan(200);

            expect(plan.from).toBe(0);
            expect(plan.to).toBe(2);
            expect(plan.stringTables).toBe(null);
        });

        test('It should return bootstrap packet positions', () => {
            const packets = [
                createPacket(-1),
                createPacket(100, DemoPacketType.DEM_FULL_PACKET.id),
                createPacket(200)
            ];

            const stub = createCodec(new Map([
                [ packets[0], { isBootstrap: true } ]
            ]));

            const index = buildIndex(stub, packets);

            const plan = index.getSeekPlan(200);

            expect(plan.bootstrap).toEqual([ 0 ]);
            expect(plan.from).toBe(1);
        });

        test('It should skip initial -1 packets for firstTick and prevent retreating into them', () => {
            const packets = [
                createPacket(-1, DemoPacketType.DEM_FILE_HEADER.id),
                createPacket(-1, DemoPacketType.DEM_SYNC_TICK.id),
                createPacket(1),
                createPacket(2)
            ];

            const stub = createCodec(new Map([
                [ packets[0], { isBootstrap: true } ]
            ]));

            const index = buildIndex(stub, packets);

            expect(index.firstTick).toBe(1);
            expect(index.lastTick).toBe(2);
            expect(index.getTickPosition(-1)).toBe(-1);
            expect(index.getTickPosition(1)).toBe(0);
            expect(index.retreat(0)).toBe(null);
        });

        test('It should start from the first tick packet instead of skipping it when DEM_FULL_PACKET follows on firstTick', () => {
            const packets = [
                createPacket(-1, DemoPacketType.DEM_SIGNON_PACKET.id),
                createPacket(-1, DemoPacketType.DEM_SYNC_TICK.id),
                createPacket(0),
                createPacket(0, DemoPacketType.DEM_FULL_PACKET.id),
                createPacket(10),
                createPacket(100, DemoPacketType.DEM_FULL_PACKET.id),
                createPacket(110)
            ];

            const stub = createCodec(new Map([
                [ packets[0], { isBootstrap: true } ]
            ]));

            const index = buildIndex(stub, packets);

            const atStart = index.getSeekPlan(0);
            const beforeSecondKeyframe = index.getSeekPlan(10);
            const afterSecondKeyframe = index.getSeekPlan(110);

            expect(atStart).toEqual({ bootstrap: [ 0 ], stringTables: null, from: 2, to: 4 });
            expect(beforeSecondKeyframe).toEqual({ bootstrap: [ 0 ], stringTables: null, from: 2, to: 5 });
            expect(afterSecondKeyframe.from).toBe(5);
            expect(afterSecondKeyframe.to).toBe(7);
            expect(afterSecondKeyframe.stringTables).not.toBe(null);
        });

        test('It should start from the first tick packet when seeking before the first keyframe', () => {
            const packets = [
                createPacket(-1, DemoPacketType.DEM_FILE_HEADER.id),
                createPacket(10),
                createPacket(20),
                createPacket(100, DemoPacketType.DEM_FULL_PACKET.id),
                createPacket(110)
            ];

            const stub = createCodec(new Map([
                [ packets[0], { isBootstrap: true } ]
            ]));

            const index = buildIndex(stub, packets);

            expect(index.getSeekPlan(20)).toEqual({ bootstrap: [ 0 ], stringTables: null, from: 1, to: 3 });
        });

        test('It should clamp seeks below firstTick to firstTick', () => {
            const packets = [
                createPacket(-1, DemoPacketType.DEM_FILE_HEADER.id),
                createPacket(1),
                createPacket(1, DemoPacketType.DEM_FULL_PACKET.id),
                createPacket(2)
            ];

            const stub = createCodec(new Map([
                [ packets[0], { isBootstrap: true } ]
            ]));

            const index = buildIndex(stub, packets);

            expect(index.getSeekPlan(-1)).toEqual({ bootstrap: [ 0 ], stringTables: null, from: 1, to: 3 });
            expect(index.getSeekPlan(0)).toEqual({ bootstrap: [ 0 ], stringTables: null, from: 1, to: 3 });
        });
    });
});
