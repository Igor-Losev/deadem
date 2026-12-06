import { describe, expect, test, vi } from 'vitest';

import Logger from '../src/core/Logger.js';

import ParserConfiguration from '../src/configurations/ParserConfiguration.js';

import DemoPacket from '../src/data/DemoPacket.js';
import InterceptorRegistry from '../src/data/InterceptorRegistry.js';

import DemoPacketType from '../src/data/enums/DemoPacketType.js';
import StringTableType from '../src/data/enums/StringTableType.js';

import StringTable from '../src/data/tables/string/StringTable.js';
import StringTableEntry from '../src/data/tables/string/StringTableEntry.js';

import ParserDiagnostics from '../src/diagnostics/ParserDiagnostics.js';

import PacketCodec from '../src/schema/PacketCodec.js';
import SchemaRegistry from '../src/schema/SchemaRegistry.js';

import DemoSession from '../src/DemoSession.js';

import PlaybackLoop from '../src/player/PlaybackLoop.js';
import PlayerPacketIndex from '../src/player/PlayerPacketIndex.js';
import ReplaySession from '../src/player/ReplaySession.js';

import createDescriptors from './support/createDescriptors.js';

const registry = new SchemaRegistry(createDescriptors({
    CDemoFullPacket: [
        [ 'string_table', 1, 'CDemoStringTables' ],
        [ 'packet', 2, 'CDemoPacket' ]
    ],
    CDemoPacket: [
        [ 'data', 3, 'bytes' ]
    ],
    CDemoStringTables: [
        [ 'tables', 1, 'CDemoStringTablesTable', true ]
    ],
    CDemoStringTablesItem: [
        [ 'str', 1, 'string' ],
        [ 'data', 2, 'bytes' ]
    ],
    CDemoStringTablesTable: [
        [ 'table_name', 1, 'string' ],
        [ 'items', 2, 'CDemoStringTablesItem', true ],
        [ 'table_flags', 4, 'int32' ]
    ],
    CMsgPlayerInfo: [
        [ 'name', 1, 'string' ]
    ]
}));

registry.registerDemoType(DemoPacketType.DEM_FULL_PACKET);
registry.registerDemoType(DemoPacketType.DEM_PACKET);
registry.registerDemoType(DemoPacketType.DEM_STRING_TABLES);
registry.registerStringTableType(StringTableType.INSTANCE_BASE_LINE);
registry.registerStringTableType(StringTableType.USER_INFO);

const codec = new PacketCodec(registry);

const UNKNOWN_TYPE_ID = 200;

function createDemoSession(diagnostics = new ParserDiagnostics(registry, Logger.NOOP)) {
    return new DemoSession(registry, ParserConfiguration.DEFAULT, diagnostics, new InterceptorRegistry(false));
}

function createRawPacket(tick) {
    return {
        ordinal: -1,
        tick: { value: tick },
        getTypeId: () => UNKNOWN_TYPE_ID
    };
}

function createIndexStub(packets, plan) {
    const stub = Object.create(PlayerPacketIndex.prototype);

    stub.getOrFail = vi.fn((index) => {
        const packet = packets[index];

        if (!packet) {
            throw new Error(`Packet not found at index [ ${index} ]`);
        }

        return packet;
    });

    stub.getSeekPlan = vi.fn(() => plan);

    Object.defineProperty(stub, 'length', { get: () => packets.length });

    return stub;
}

function createSession(packets, plan, breakInterval = 1000) {
    const diagnostics = new ParserDiagnostics(registry, Logger.NOOP);
    const demoSession = createDemoSession(diagnostics);
    const index = createIndexStub(packets, plan);
    const session = new ReplaySession(demoSession, index, breakInterval);

    return { demoSession, diagnostics, index, session };
}

describe('ReplaySession', () => {
    describe('constructor', () => {
        test('It should validate dependencies', () => {
            const demoSession = createDemoSession();
            const index = createIndexStub([ ], { bootstrap: [ ], stringTables: null, from: 0, to: 0 });

            expect(() => new ReplaySession({}, index, 1000)).toThrow('session');
            expect(() => new ReplaySession(demoSession, {}, 1000)).toThrow('index');
            expect(() => new ReplaySession(demoSession, index, 0)).toThrow('breakInterval');
        });
    });

    describe('seek', () => {
        test('It should reset the demo, then replay bootstrap, string tables and the packet range', async () => {
            const packets = [ createRawPacket(-1), createRawPacket(10), createRawPacket(20), createRawPacket(30) ];
            const snapshotTable = new StringTable(0, StringTableType.INSTANCE_BASE_LINE, 0, null);
            const plan = { bootstrap: [ 0 ], stringTables: [ snapshotTable ], from: 1, to: 4 };

            const { demoSession, diagnostics, session } = createSession(packets, plan);

            const resetSpy = vi.spyOn(demoSession.demo, 'reset');
            const snapshotSpy = vi.spyOn(demoSession, 'extractStringTableSnapshot');
            const trackerSpy = vi.spyOn(diagnostics.packet, 'handleDemoPacketRaw');

            const tick = await session.seek(30);

            expect(tick).toBe(30);
            expect(resetSpy).toHaveBeenCalledTimes(1);
            expect(trackerSpy).toHaveBeenCalledTimes(4);
            expect(snapshotSpy).toHaveBeenCalledTimes(1);
            expect(snapshotSpy).toHaveBeenCalledWith(plan.stringTables);
            expect(session.cursor).toBe(4);

            const bootstrapOrder = trackerSpy.mock.invocationCallOrder[0];
            const snapshotOrder = snapshotSpy.mock.invocationCallOrder[0];
            const firstRangeOrder = trackerSpy.mock.invocationCallOrder[1];

            expect(snapshotOrder).toBeGreaterThan(bootstrapOrder);
            expect(snapshotOrder).toBeLessThan(firstRangeOrder);
        });

        test('It should skip snapshot extraction when plan.stringTables is null', async () => {
            const packets = [ createRawPacket(10), createRawPacket(20) ];
            const plan = { bootstrap: [ ], stringTables: null, from: 0, to: 2 };

            const { demoSession, session } = createSession(packets, plan);
            const snapshotSpy = vi.spyOn(demoSession, 'extractStringTableSnapshot');

            await session.seek(20);

            expect(snapshotSpy).not.toHaveBeenCalled();
        });

        test('It should replace bootstrap string tables and baselines without mutating the snapshot', async () => {
            const bootstrapPacket = codec.encodeDemoPacket(new DemoPacket(0, DemoPacketType.DEM_STRING_TABLES, -1, {
                tables: [
                    {
                        tableName: 'instancebaseline',
                        tableFlags: 0,
                        items: [
                            { str: '1', data: Uint8Array.from([ 1 ]) },
                            { str: '99', data: Uint8Array.from([ 99 ]) }
                        ]
                    }
                ]
            }));

            const keyframePacket = codec.encodeDemoPacket(new DemoPacket(1, DemoPacketType.DEM_FULL_PACKET, 100, {
                messagePackets: [ ],
                stringTables: null
            }));

            const snapshotTable = new StringTable(0, StringTableType.synthesize('instancebaseline'), 0, null);

            snapshotTable.registerEntry(new StringTableEntry(snapshotTable, 0, '1', Uint8Array.from([ 42 ])));

            const userInfoTable = new StringTable(1, StringTableType.synthesize('userinfo'), 0, null);
            const encodedPlayer = registry.getEncoder('CMsgPlayerInfo').encode({ name: 'player' });

            userInfoTable.registerEntry(new StringTableEntry(userInfoTable, 0, '0', encodedPlayer));

            const plan = { bootstrap: [ 0 ], stringTables: [ snapshotTable, userInfoTable ], from: 1, to: 2 };
            const { demoSession, session } = createSession([ bootstrapPacket, keyframePacket ], plan);

            await session.seek(100);

            const liveTable = demoSession.demo.stringTableContainer.getByType(StringTableType.INSTANCE_BASE_LINE);
            const liveUserInfo = demoSession.demo.stringTableContainer.getByType(StringTableType.USER_INFO);

            expect(liveTable).not.toBe(null);
            expect(liveTable).not.toBe(snapshotTable);
            expect(liveTable.type).toBe(StringTableType.INSTANCE_BASE_LINE);
            expect(liveTable.getEntriesCount()).toBe(1);
            expect(Array.from(liveTable.getEntryById(0).value)).toEqual([ 42 ]);
            expect(demoSession.demo.getClassBaseline(99)).toBe(null);
            expect(Array.from(demoSession.demo.getClassBaseline(1).raw)).toEqual([ 42 ]);

            expect(liveUserInfo).not.toBe(null);
            expect(liveUserInfo.type).toBe(StringTableType.USER_INFO);
            expect(liveUserInfo.getEntryById(0).value.name).toBe('player');

            liveTable.registerEntry(new StringTableEntry(liveTable, 1, '2', Uint8Array.from([ 7 ])));

            expect(snapshotTable.getEntriesCount()).toBe(1);
        });

        test('It should assign sequential ordinals starting from zero', async () => {
            const packets = [ createRawPacket(-1), createRawPacket(10), createRawPacket(20) ];
            const plan = { bootstrap: [ 0 ], stringTables: null, from: 1, to: 3 };

            const { session } = createSession(packets, plan);

            await session.seek(20);

            expect(packets.map(packet => packet.ordinal)).toEqual([ 0, 1, 2 ]);
        });

        test('It should reject when aborted', async () => {
            const packets = [ createRawPacket(10) ];
            const plan = { bootstrap: [ ], stringTables: null, from: 0, to: 1 };

            const { session } = createSession(packets, plan);

            session.abort();

            await expect(session.seek(10)).rejects.toThrow('aborted');
        });

        test('It should stop a seek in progress when aborted', async () => {
            const packets = [ createRawPacket(10), createRawPacket(20), createRawPacket(30), createRawPacket(40) ];
            const plan = { bootstrap: [ ], stringTables: null, from: 0, to: 4 };

            const { session } = createSession(packets, plan, 1);

            const promise = session.seek(40);

            session.abort();

            await expect(promise).rejects.toThrow('aborted');
        });
    });

    describe('process', () => {
        test('It should throw before the first seek', () => {
            const packets = [ createRawPacket(10) ];
            const plan = { bootstrap: [ ], stringTables: null, from: 0, to: 1 };

            const { session } = createSession(packets, plan);

            expect(() => session.process(1)).toThrow('has not been positioned');
        });

        test('It should advance the cursor and return the tick of the last processed packet', async () => {
            const packets = [ createRawPacket(10), createRawPacket(20), createRawPacket(30) ];
            const plan = { bootstrap: [ ], stringTables: null, from: 0, to: 1 };

            const { session } = createSession(packets, plan);

            await session.seek(10);

            expect(session.cursor).toBe(1);

            const tick = session.process(2);

            expect(tick).toBe(30);
            expect(session.cursor).toBe(3);
        });

        test('It should clamp processing at the end of the index', async () => {
            const packets = [ createRawPacket(10), createRawPacket(20) ];
            const plan = { bootstrap: [ ], stringTables: null, from: 0, to: 1 };

            const { session } = createSession(packets, plan);

            await session.seek(10);

            const tick = session.process(100);

            expect(tick).toBe(20);
            expect(session.cursor).toBe(2);
        });

        test('It should throw when aborted', async () => {
            const packets = [ createRawPacket(10), createRawPacket(20) ];
            const plan = { bootstrap: [ ], stringTables: null, from: 0, to: 1 };

            const { session } = createSession(packets, plan);

            await session.seek(10);

            session.abort();

            expect(() => session.process(1)).toThrow('aborted');
        });
    });

    describe('integration with PlaybackLoop', () => {
        test('It should drive ticks through the loop until the packets are exhausted', async () => {
            const packets = [ createRawPacket(10), createRawPacket(20), createRawPacket(30) ];
            const plan = { bootstrap: [ ], stringTables: null, from: 0, to: 1 };

            const { session } = createSession(packets, plan);

            const tick = await session.seek(10);

            const loop = new PlaybackLoop(() => {
                if (session.cursor >= packets.length) {
                    return null;
                }

                return session.process(1);
            }, tick, 0.001);

            await loop.run();

            expect(session.cursor).toBe(3);
        });
    });
});
