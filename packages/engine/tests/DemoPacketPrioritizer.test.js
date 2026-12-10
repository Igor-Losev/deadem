import { describe, expect, test } from 'vitest';

import Logger from '../src/core/Logger.js';

import DemoPacket from '../src/data/DemoPacket.js';
import MessagePacket from '../src/data/MessagePacket.js';

import DemoPacketType from '../src/data/enums/DemoPacketType.js';
import MessagePacketType from '../src/data/enums/MessagePacketType.js';

import ParserDiagnostics from '../src/diagnostics/ParserDiagnostics.js';

import DemoPacketPrioritizer from '../src/processing/DemoPacketPrioritizer.js';

import SchemaRegistry from '../src/schema/SchemaRegistry.js';

import createDescriptors from './support/createDescriptors.js';

const MESSAGE_TYPES = {
    clearTables: MessagePacketType.SVC_CLEAR_ALL_STRING_TABLES,
    createTable: MessagePacketType.SVC_CREATE_STRING_TABLE,
    entities: MessagePacketType.SVC_PACKET_ENTITIES,
    event: MessagePacketType.GE_SOURCE1_LEGACY_GAME_EVENT,
    eventList: MessagePacketType.GE_SOURCE1_LEGACY_GAME_EVENT_LIST,
    keyframe: MessagePacketType.SVC_USER_COMMAND_KEYFRAME,
    serverInfo: MessagePacketType.SVC_SERVER_INFO,
    spawnGroup: MessagePacketType.NET_SPAWN_GROUP_LOAD,
    tick: MessagePacketType.NET_TICK,
    updateTable: MessagePacketType.SVC_UPDATE_STRING_TABLE,
    userCommands: MessagePacketType.SVC_USER_COMMANDS
};

const prioritizer = new DemoPacketPrioritizer(new ParserDiagnostics(new SchemaRegistry(createDescriptors({ })), Logger.NOOP));

/**
 * @param {DemoPacketType} demoPacketType
 * @param {Array<string>} names - Keys of `MESSAGE_TYPES`, a `#n` suffix tells apart messages of one type.
 * @returns {Array<string>} The names in prioritized order.
 */
function prioritize(demoPacketType, names) {
    const messagePackets = names.map(name => new MessagePacket(MESSAGE_TYPES[name.split('#')[0]], name));

    prioritizer.prioritize(new DemoPacket(0, demoPacketType, 1, { messagePackets, stringTables: null }));

    return messagePackets.map(messagePacket => messagePacket.data);
}

describe('DemoPacketPrioritizer', () => {
    test.each([
        [ 'keep game messages and user commands in record order', [ 'event', 'userCommands', 'entities' ], [ 'event', 'userCommands', 'entities' ] ],
        [ 'put NET_TICK first and keep the rest in record order', [ 'event#1', 'tick', 'entities', 'event#2' ], [ 'tick', 'event#1', 'entities', 'event#2' ] ],
        [ 'move user commands recorded after entities right before them', [ 'event#1', 'entities', 'event#2', 'userCommands' ], [ 'event#1', 'userCommands', 'entities', 'event#2' ] ],
        [ 'keep the order of moved user commands', [ 'entities', 'userCommands', 'keyframe' ], [ 'userCommands', 'keyframe', 'entities' ] ],
        [ 'move user commands before the first entity update', [ 'entities#1', 'event', 'entities#2', 'userCommands' ], [ 'userCommands', 'entities#1', 'event', 'entities#2' ] ],
        [ 'keep user commands in place without entity updates', [ 'event#1', 'userCommands', 'event#2' ], [ 'event#1', 'userCommands', 'event#2' ] ],
        [
            'put service messages after NET_TICK in record order',
            [ 'userCommands', 'updateTable', 'clearTables', 'createTable', 'tick', 'serverInfo', 'spawnGroup', 'eventList', 'entities' ],
            [ 'tick', 'updateTable', 'clearTables', 'createTable', 'serverInfo', 'spawnGroup', 'eventList', 'userCommands', 'entities' ]
        ]
    ])('It should %s', (_, names, expected) => {
        expect(prioritize(DemoPacketType.DEM_PACKET, names)).toEqual(expected);
    });

    test('It should move user commands in a full packet', () => {
        expect(prioritize(DemoPacketType.DEM_FULL_PACKET, [ 'tick', 'entities', 'userCommands' ])).toEqual([ 'tick', 'userCommands', 'entities' ]);
    });
});
