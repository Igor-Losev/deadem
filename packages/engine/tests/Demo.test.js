import { describe, expect, test, vi } from 'vitest';

import Logger from '../src/core/Logger.js';

import ParserConfiguration from '../src/configurations/ParserConfiguration.js';

import Class from '../src/data/Class.js';
import ClassBaseline from '../src/data/ClassBaseline.js';
import Demo from '../src/data/Demo.js';
import DemoPacket from '../src/data/DemoPacket.js';
import InterceptorRegistry from '../src/data/InterceptorRegistry.js';
import MessagePacket from '../src/data/MessagePacket.js';
import Server from '../src/data/Server.js';

import Entity from '../src/data/entity/Entity.js';

import DemoPacketType from '../src/data/enums/DemoPacketType.js';
import InterceptorStage from '../src/data/enums/InterceptorStage.js';
import MessagePacketType from '../src/data/enums/MessagePacketType.js';
import StringTableOperation from '../src/data/enums/StringTableOperation.js';
import StringTableType from '../src/data/enums/StringTableType.js';

import Serializer from '../src/data/fields/Serializer.js';

import StringTable from '../src/data/tables/string/StringTable.js';
import StringTableEntry from '../src/data/tables/string/StringTableEntry.js';
import StringTableInstructions from '../src/data/tables/string/StringTableInstructions.js';
import StringTableMutationEvent from '../src/data/tables/string/StringTableMutationEvent.js';

import ParserDiagnostics from '../src/diagnostics/ParserDiagnostics.js';

import PacketCodec from '../src/schema/PacketCodec.js';
import SchemaRegistry from '../src/schema/SchemaRegistry.js';

import DemoSession from '../src/DemoSession.js';

import createDescriptors from './support/createDescriptors.js';

function createClass(id, name) {
    return new Class(id, name, new Serializer(name, 1, []));
}

function createEntity(index, clazz) {
    return new Entity(index, 1, clazz);
}

describe('Demo', () => {
    test('It should expose entities by class name through the class index', () => {
        const demo = new Demo();
        const playerClass = createClass(1, 'CCitadelPlayerController');
        const rulesClass = createClass(2, 'CCitadelGameRulesProxy');
        const player1 = createEntity(10, playerClass);
        const player2 = createEntity(11, playerClass);
        const rules = createEntity(20, rulesClass);

        demo.registerEntity(player1);
        demo.registerEntity(rules);
        demo.registerEntity(player2);

        expect(demo.getEntitiesByClassName('CCitadelPlayerController')).toEqual([ player1, player2 ]);
        expect(Array.from(demo.getEntitiesByClassNameIterator('CCitadelPlayerController'))).toEqual([ player1, player2 ]);
        expect(Array.from(demo.getEntityIterator())).toEqual([ player1, player2, rules ]);
    });

    test('It should remove deleted entities from the class index', () => {
        const demo = new Demo();
        const clazz = createClass(1, 'CCitadelPlayerController');
        const player1 = createEntity(10, clazz);
        const player2 = createEntity(11, clazz);

        demo.registerEntity(player1);
        demo.registerEntity(player2);

        expect(demo.deleteEntity(10)).toBe(player1);
        expect(demo.getEntitiesByClassName('CCitadelPlayerController')).toEqual([ player2 ]);
    });

    test('It should update the class index when an entity index is replaced', () => {
        const demo = new Demo();
        const playerClass = createClass(1, 'CCitadelPlayerController');
        const npcClass = createClass(2, 'C_NPC_Trooper');
        const oldEntity = createEntity(10, playerClass);
        const newEntity = createEntity(10, npcClass);

        demo.registerEntity(oldEntity);
        demo.registerEntity(newEntity);

        expect(demo.getEntitiesByClassName('CCitadelPlayerController')).toEqual([]);
        expect(demo.getEntitiesByClassName('C_NPC_Trooper')).toEqual([ newEntity ]);
        expect(demo.getEntity(10)).toBe(newEntity);
    });

    test('It should clear the class index on reset', () => {
        const demo = new Demo();
        const clazz = createClass(1, 'CCitadelPlayerController');
        const entity = createEntity(10, clazz);

        demo.registerEntity(entity);
        demo.reset();

        expect(demo.getEntities()).toEqual([]);
        expect(demo.getEntitiesByClassName('CCitadelPlayerController')).toEqual([]);
        expect(Array.from(demo.getEntitiesByClassNameIterator('CCitadelPlayerController'))).toEqual([]);
        expect(demo.getEntity(10)).toBeNull();
    });

    test('It should not return a deleted entity through the index lookups', () => {
        const demo = new Demo();
        const clazz = createClass(1, 'CCitadelPlayerController');
        const entity = createEntity(10, clazz);

        demo.registerEntity(entity);

        expect(demo.getEntity(10)).toBe(entity);
        expect(demo.getEntityByHandle(entity.handle)).toBe(entity);

        demo.deleteEntity(10);

        expect(demo.getEntity(10)).toBeNull();
        expect(demo.getEntityByHandle(entity.handle)).toBeNull();
    });

    test('It should keep the class baseline when alternate baselines of the class arrive', () => {
        const demo = new Demo();
        const table = new StringTable(0, StringTableType.INSTANCE_BASE_LINE, 0, new StringTableInstructions(0, false, false));

        const baseline = new StringTableEntry(table, 0, '37', new Uint8Array([ 1, 2, 3 ]));
        const alternate = new StringTableEntry(table, 1, '37:0', new Uint8Array([ 9, 9, 9, 9 ]));

        table.registerEntry(baseline);
        table.registerEntry(alternate);

        demo.applyStringTableEvents([ new StringTableMutationEvent(StringTableOperation.CREATE, table, table.getEntries()) ]);

        expect(demo.getClassBaseline(37).compare(new ClassBaseline(37, new Uint8Array([ 1, 2, 3 ])))).toBe(true);
    });

    test('It should register alternate baselines by class and index', () => {
        const demo = new Demo();
        const table = new StringTable(0, StringTableType.INSTANCE_BASE_LINE, 0, new StringTableInstructions(0, false, false));

        table.registerEntry(new StringTableEntry(table, 0, '37:0', new Uint8Array([ 9, 9, 9, 9 ])));
        table.registerEntry(new StringTableEntry(table, 1, '37:12', new Uint8Array([ 7 ])));

        demo.applyStringTableEvents([ new StringTableMutationEvent(StringTableOperation.CREATE, table, table.getEntries()) ]);

        expect(demo.getAlternateBaseline(37, 0).compare(new ClassBaseline(37, new Uint8Array([ 9, 9, 9, 9 ])))).toBe(true);
        expect(demo.getAlternateBaseline(37, 12).compare(new ClassBaseline(37, new Uint8Array([ 7 ])))).toBe(true);
        expect(demo.getAlternateBaseline(37, 1)).toBeNull();
        expect(demo.getClassBaseline(37)).toBeNull();

        demo.reset();

        expect(demo.getAlternateBaseline(37, 0)).toBeNull();
    });

    test('It should update server tick from NET_TICK before other messages in the packet', () => {
        const registry = new SchemaRegistry(createDescriptors({
            CDemoPacket: [
                [ 'data', 3, 'bytes' ]
            ],
            CNETMsg_Tick: [
                [ 'tick', 1, 'uint32' ]
            ],
            CSVCMsg_ServerInfo: [
                [ 'max_classes', 1, 'int32' ],
                [ 'max_clients', 2, 'int32' ],
                [ 'tick_interval', 3, 'float' ]
            ]
        }));

        registry.registerDemoType(DemoPacketType.DEM_PACKET);
        registry.registerMessageType(MessagePacketType.NET_TICK);
        registry.registerMessageType(MessagePacketType.SVC_SERVER_INFO);

        const codec = new PacketCodec(registry);
        const interceptors = new InterceptorRegistry(false);
        const session = new DemoSession(registry, ParserConfiguration.DEFAULT, new ParserDiagnostics(registry, Logger.NOOP), interceptors);

        const observed = { preNetTick: undefined, postNetTick: undefined, serverInfoServerTick: undefined };

        interceptors.registerPre(InterceptorStage.MESSAGE_PACKET, (_demoPacket, messagePacket) => {
            if (messagePacket.type === MessagePacketType.NET_TICK) {
                observed.preNetTick = session.demo.serverTick;
            } else if (messagePacket.type === MessagePacketType.SVC_SERVER_INFO) {
                observed.serverInfoServerTick = session.demo.serverTick;
            }
        });

        interceptors.registerPost(InterceptorStage.MESSAGE_PACKET, (_demoPacket, messagePacket) => {
            if (messagePacket.type === MessagePacketType.NET_TICK) {
                observed.postNetTick = session.demo.serverTick;
            }
        });

        const raw = codec.encodeDemoPacket(new DemoPacket(0, DemoPacketType.DEM_PACKET, 42, {
            messagePackets: [
                new MessagePacket(MessagePacketType.SVC_SERVER_INFO, { maxClasses: 100, maxClients: 16, tickInterval: 0.015625 }),
                new MessagePacket(MessagePacketType.NET_TICK, { tick: 7000 })
            ],
            stringTables: null
        }));

        session.process(raw);

        expect(observed.preNetTick).toBe(null);
        expect(observed.postNetTick).toBe(7000);
        expect(observed.serverInfoServerTick).toBe(7000);
        expect(session.demo.serverTick).toBe(7000);

        session.reset();

        expect(session.demo.serverTick).toBe(null);
    });

    test('It should deliver the raw message when a legacy game event has no descriptor', () => {
        const registry = new SchemaRegistry(createDescriptors({
            CDemoPacket: [ [ 'data', 3, 'bytes' ] ],
            CMsgSource1LegacyGameEvent: [ [ 'eventid', 2, 'int32' ] ]
        }));

        registry.registerDemoType(DemoPacketType.DEM_PACKET);
        registry.registerMessageType(MessagePacketType.GE_SOURCE1_LEGACY_GAME_EVENT);

        const codec = new PacketCodec(registry);
        const interceptors = new InterceptorRegistry(false);
        const diagnostics = new ParserDiagnostics(registry, Logger.NOOP);
        const session = new DemoSession(registry, ParserConfiguration.DEFAULT, diagnostics, interceptors);
        const raw = codec.encodeDemoPacket(new DemoPacket(0, DemoPacketType.DEM_PACKET, 1, {
            messagePackets: [ new MessagePacket(MessagePacketType.GE_SOURCE1_LEGACY_GAME_EVENT, { eventid: 42 }) ],
            stringTables: null
        }));

        const onMessagePacket = vi.fn();
        const onLegacyGameEvent = vi.fn();

        interceptors.registerPost(InterceptorStage.MESSAGE_PACKET, onMessagePacket);
        interceptors.registerPost(InterceptorStage.LEGACY_GAME_EVENT, onLegacyGameEvent);
        session.process(raw);

        expect(onLegacyGameEvent).not.toHaveBeenCalled();
        expect(onMessagePacket).toHaveBeenCalledTimes(1);
    });

    test('It should reject invalid Server dimensions and truncated entity packets', () => {
        expect(() => new Server(0, 16, 0.015625)).toThrow('Invalid maxClasses');
        expect(() => new Server(100, -1, 0.015625)).toThrow('Invalid maxClients');
        expect(() => new Server(100, 16, 0)).toThrow('Invalid tickInterval');
        expect(() => new Server(100, 16, Number.NaN)).toThrow('Invalid tickInterval');

        const registry = new SchemaRegistry(createDescriptors({
            CDemoPacket: [ [ 'data', 3, 'bytes' ] ],
            CSVCMsg_PacketEntities: [
                [ 'updated_entries', 2, 'int32' ],
                [ 'entity_data', 5, 'bytes' ]
            ]
        }));

        registry.registerDemoType(DemoPacketType.DEM_PACKET);
        registry.registerMessageType(MessagePacketType.SVC_PACKET_ENTITIES);

        const codec = new PacketCodec(registry);
        const session = new DemoSession(registry, ParserConfiguration.DEFAULT, new ParserDiagnostics(registry, Logger.NOOP), new InterceptorRegistry(false));

        session.demo.registerServer(new Server(100, 16, 0.015625));

        const raw = codec.encodeDemoPacket(new DemoPacket(0, DemoPacketType.DEM_PACKET, 1, {
            messagePackets: [
                new MessagePacket(MessagePacketType.SVC_PACKET_ENTITIES, { entityData: new Uint8Array(0), updatedEntries: 2_000_000_000 })
            ],
            stringTables: null
        }));

        expect(() => session.process(raw)).toThrow('Unexpected end of entityData');
    });
});
