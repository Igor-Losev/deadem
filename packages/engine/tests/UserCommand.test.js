import { create, toBinary } from '@bufbuild/protobuf';
import { describe, expect, test } from 'vitest';

import Logger from '../src/core/Logger.js';
import ProtoDecoder from '../src/core/proto/ProtoDecoder.js';

import ParserConfiguration from '../src/configurations/ParserConfiguration.js';

import DemoPacket from '../src/data/DemoPacket.js';
import InterceptorRegistry from '../src/data/InterceptorRegistry.js';
import MessagePacket from '../src/data/MessagePacket.js';
import UserCommand from '../src/data/UserCommand.js';

import DemoPacketType from '../src/data/enums/DemoPacketType.js';
import EmbeddedMessageType from '../src/data/enums/EmbeddedMessageType.js';
import InterceptorStage from '../src/data/enums/InterceptorStage.js';
import MessagePacketType from '../src/data/enums/MessagePacketType.js';

import ParserDiagnostics from '../src/diagnostics/ParserDiagnostics.js';

import PacketCodec from '../src/schema/PacketCodec.js';
import SchemaRegistry from '../src/schema/SchemaRegistry.js';

import DemoSession from '../src/DemoSession.js';

import createDescriptors from './support/createDescriptors.js';

function createDescriptorsForTest() {
    return createDescriptors({
        TestAngle: [
            [ 'x', 1, 'float' ],
            [ 'y', 2, 'float' ]
        ],
        TestEnvelope: [
            [ 'tick', 1, 'int32' ],
            [ 'angle', 2, 'TestAngle' ],
            [ 'big', 3, 'uint64' ],
            [ 'tags', 4, 'string', true ],
            [ 'crc', 5, 'bytes' ]
        ],
        TestContract: [
            [ 'tick', 1, 'int32' ],
            [ 'active', 2, 'bool' ],
            [ 'big', 3, 'uint64' ],
            [ 'ratio', 4, 'float' ],
            [ 'note', 5, 'string' ],
            [ 'crc', 6, 'bytes' ]
        ]
    });
}

/**
 * @param {string} typeName
 * @param {Record<string, *>} values
 * @returns {{ decoder: ProtoDecoder, data: Uint8Array }}
 */
function encode(typeName, values) {
    const schema = /** @type {*} */ (createDescriptorsForTest().getMessage(typeName));

    return { decoder: ProtoDecoder.fromDescriptor(schema), data: toBinary(schema, create(schema, values)) };
}

describe('UserCommand', () => {
    test('It should decode nested messages and read uint64 as bigint', () => {
        const crc = new Uint8Array([ 1, 2, 3 ]);
        const { decoder, data } = encode('TestEnvelope', { tick: 7, angle: { x: 1.5, y: -2.5 }, big: 42n, tags: [ 'left', 'right' ], crc });

        const command = UserCommand.fromData(0, 1, data, decoder);

        expect(command.state).toEqual({ tick: 7, angle: { x: 1.5, y: -2.5 }, big: 42n, tags: [ 'left', 'right' ], crc });
    });

    test('It should apply a delta in place, keeping .state a live reference', () => {
        const { decoder, data } = encode('TestEnvelope', { tick: 1, angle: { x: 0, y: 0 }, tags: [] });
        const command = UserCommand.fromData(0, 1, data, decoder);
        const state = command.state;

        command.applyDelta(2, new Uint8Array([ 0x08, 0x02 ]));

        expect(command.state).toBe(state);
        expect(command.state.tick).toBe(2);
    });

    test('It should represent a field the same way from a keyframe or a delta', () => {
        const { decoder, data } = encode('TestContract', { tick: 5, active: true, big: 300n, ratio: 1.5, note: 'hi', crc: new Uint8Array([ 1, 2, 3 ]) });

        const keyframe = UserCommand.fromData(0, 1, data, decoder);
        const delta = new UserCommand(0, 1, { }, decoder);

        delta.applyDelta(2, new Uint8Array([
            0x08, 0x05,
            0x10, 0x01,
            0x18, 0xac, 0x02,
            0x25, 0x00, 0x00, 0xc0, 0x3f,
            0x2a, 0x02, 0x68, 0x69,
            0x32, 0x03, 0x01, 0x02, 0x03
        ]));

        expect(delta.state).toEqual(keyframe.state);
    });

    test('It should reject a non-plain-object state', () => {
        const { decoder } = encode('TestEnvelope', { });

        expect(() => new UserCommand(0, 1, null, decoder)).toThrow();
        expect(() => new UserCommand(0, 1, 'nope', decoder)).toThrow();
        expect(() => new UserCommand(0, 1, [], decoder)).toThrow();
    });
});

class TestUserCommandType extends EmbeddedMessageType { }

const testUserCommandType = new TestUserCommandType('TEST_USER_COMMAND', 'TestUserCmd');

/**
 * @param {ParserConfiguration} [configuration=ParserConfiguration.DEFAULT]
 */
function createSessionFixture(configuration = ParserConfiguration.DEFAULT) {
    const registry = new SchemaRegistry(createDescriptors({
        CDemoFullPacket: [
            [ 'packet', 2, 'CDemoPacket' ]
        ],
        CDemoPacket: [
            [ 'data', 3, 'bytes' ]
        ],
        CMsgServerUserCmd: [
            [ 'data', 1, 'bytes' ],
            [ 'cmd_number', 2, 'int32' ],
            [ 'player_slot', 3, 'int32' ],
            [ 'server_tick_executed', 4, 'int32' ],
            [ 'delta_data', 6, 'bytes' ]
        ],
        CNETMsg_Tick: [
            [ 'tick', 1, 'uint32' ]
        ],
        CSVCMsg_UserCommands: [
            [ 'commands', 1, 'CMsgServerUserCmd', true ]
        ],
        TestUserCmd: [
            [ 'tick', 1, 'int32' ],
            [ 'angle', 2, 'int32' ]
        ]
    }));

    registry.registerDemoType(DemoPacketType.DEM_FULL_PACKET);
    registry.registerDemoType(DemoPacketType.DEM_PACKET);
    registry.registerMessageType(MessagePacketType.NET_TICK);
    registry.registerMessageType(MessagePacketType.SVC_USER_COMMANDS);
    registry.registerUserCommandType(testUserCommandType);

    const codec = new PacketCodec(registry);
    const cmdEncoder = registry.getEncoder('TestUserCmd');
    const diagnostics = new ParserDiagnostics(registry, Logger.NOOP);
    const interceptors = new InterceptorRegistry(true);
    const events = [ ];

    interceptors.registerPost(InterceptorStage.USER_COMMAND, (_demoPacket, _messagePacket, batch) => {
        events.push(...batch);
    });

    const session = new DemoSession(registry, configuration, diagnostics, interceptors);

    let sequence = 0;

    /**
     * @param {DemoPacketType} demoType
     * @param {number} demoTick
     * @param {Array<MessagePacket>} messagePackets
     */
    const feed = (demoType, demoTick, messagePackets) => {
        const raw = codec.encodeDemoPacket(new DemoPacket(sequence++, demoType, demoTick, {
            messagePackets,
            stringTables: null
        }));

        session.process(raw);
    };

    /**
     * @param {{ tick?: number, angle?: number }} fields
     * @returns {Uint8Array}
     */
    const encodeCmd = fields => cmdEncoder.encode(fields);

    return { encodeCmd, events, feed, session };
}

describe('DemoSession user commands', () => {
    test('It should reject a snapshot keyframe ahead of serverTick even with messagePacketTypes restricted to SVC_USER_COMMANDS', () => {
        const configuration = new ParserConfiguration({ messagePacketTypes: [ MessagePacketType.SVC_USER_COMMANDS ] });
        const { encodeCmd, events, feed, session } = createSessionFixture(configuration);

        feed(DemoPacketType.DEM_FULL_PACKET, 11520, [
            new MessagePacket(MessagePacketType.SVC_USER_COMMANDS, {
                commands: [ { playerSlot: 1, cmdNumber: 24760, serverTickExecuted: 25594, data: encodeCmd({ tick: 99, angle: 180 }) } ]
            }),
            new MessagePacket(MessagePacketType.NET_TICK, { tick: 17914 })
        ]);

        expect(session.demo.getUserCommand(1)).toBe(null);
        expect(events).toHaveLength(0);
    });

    test('It should accept a snapshot keyframe at serverTick and with a +1 tick race', () => {
        const { encodeCmd, feed, session } = createSessionFixture();

        feed(DemoPacketType.DEM_FULL_PACKET, 100, [
            new MessagePacket(MessagePacketType.NET_TICK, { tick: 1000 }),
            new MessagePacket(MessagePacketType.SVC_USER_COMMANDS, {
                commands: [
                    { playerSlot: 0, cmdNumber: 500, serverTickExecuted: 1000, data: encodeCmd({ tick: 10, angle: 45 }) },
                    { playerSlot: 1, cmdNumber: 601, serverTickExecuted: 1001, data: encodeCmd({ tick: 20, angle: 90 }) }
                ]
            })
        ]);

        feed(DemoPacketType.DEM_PACKET, 101, [
            new MessagePacket(MessagePacketType.NET_TICK, { tick: 1001 }),
            new MessagePacket(MessagePacketType.SVC_USER_COMMANDS, {
                commands: [
                    { playerSlot: 0, cmdNumber: 501, serverTickExecuted: 1001, deltaData: new Uint8Array([ 0x08, 0x0b ]) },
                    { playerSlot: 1, cmdNumber: 601, serverTickExecuted: 1001, deltaData: new Uint8Array([ 0x08, 0x14 ]) }
                ]
            })
        ]);

        expect(session.demo.getUserCommand(0)?.state).toEqual({ tick: 11, angle: 45 });
        expect(session.demo.getUserCommand(1)?.state).toEqual({ tick: 20, angle: 90 });
    });

    test('It should ignore a delta with a cmdNumber older than the current command', () => {
        const { encodeCmd, events, feed, session } = createSessionFixture();

        feed(DemoPacketType.DEM_PACKET, 100, [
            new MessagePacket(MessagePacketType.NET_TICK, { tick: 1000 }),
            new MessagePacket(MessagePacketType.SVC_USER_COMMANDS, {
                commands: [ { playerSlot: 0, cmdNumber: 500, serverTickExecuted: 1000, data: encodeCmd({ tick: 10, angle: 45 }) } ]
            })
        ]);

        events.length = 0;

        feed(DemoPacketType.DEM_PACKET, 101, [
            new MessagePacket(MessagePacketType.NET_TICK, { tick: 1001 }),
            new MessagePacket(MessagePacketType.SVC_USER_COMMANDS, {
                commands: [ { playerSlot: 0, cmdNumber: 499, serverTickExecuted: 1001, deltaData: new Uint8Array([ 0x08, 0x01 ]) } ]
            })
        ]);

        expect(session.demo.getUserCommand(0)?.number).toBe(500);
        expect(session.demo.getUserCommand(0)?.state).toEqual({ tick: 10, angle: 45 });
        expect(events).toHaveLength(0);
    });
});
