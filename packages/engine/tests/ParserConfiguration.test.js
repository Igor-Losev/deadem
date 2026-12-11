import { describe, expect, test } from 'vitest';

import ParserConfiguration from '../src/configurations/ParserConfiguration.js';

import MessagePacketType from '../src/data/enums/MessagePacketType.js';

describe('ParserConfiguration', () => {
    test('It should include the legacy game event list when legacy game events are allowlisted', () => {
        const configuration = new ParserConfiguration({
            messagePacketTypes: [ MessagePacketType.GE_SOURCE1_LEGACY_GAME_EVENT ]
        });

        expect(configuration.getIsMessagePacketTypeAllowed(MessagePacketType.GE_SOURCE1_LEGACY_GAME_EVENT_LIST.id)).toBe(true);
    });

    test('It should keep the legacy game event list outside an unrelated allowlist', () => {
        const configuration = new ParserConfiguration({
            messagePacketTypes: [ MessagePacketType.SVC_PACKET_ENTITIES ]
        });

        expect(configuration.getIsMessagePacketTypeAllowed(MessagePacketType.GE_SOURCE1_LEGACY_GAME_EVENT_LIST.id)).toBe(false);
    });

    test('It should reject excluding the list while legacy game events are allowed', () => {
        expect(() => new ParserConfiguration({
            messagePacketTypesExclude: [ MessagePacketType.GE_SOURCE1_LEGACY_GAME_EVENT_LIST ]
        })).toThrow('requires MessagePacketType.GE_SOURCE1_LEGACY_GAME_EVENT_LIST');
    });

    test('It should allow excluding both legacy game events and their list', () => {
        const configuration = new ParserConfiguration({
            messagePacketTypesExclude: [
                MessagePacketType.GE_SOURCE1_LEGACY_GAME_EVENT,
                MessagePacketType.GE_SOURCE1_LEGACY_GAME_EVENT_LIST
            ]
        });

        expect(configuration.getIsMessagePacketTypeAllowed(MessagePacketType.GE_SOURCE1_LEGACY_GAME_EVENT_LIST.id)).toBe(false);
        expect(configuration.getIsMessagePacketTypeAllowed(MessagePacketType.GE_SOURCE1_LEGACY_GAME_EVENT.id)).toBe(false);
    });

    test('It should include user command keyframes when user commands are allowlisted', () => {
        const configuration = new ParserConfiguration({
            messagePacketTypes: [ MessagePacketType.SVC_USER_COMMANDS ]
        });

        expect(configuration.getIsMessagePacketTypeAllowed(MessagePacketType.SVC_USER_COMMAND_KEYFRAME.id)).toBe(true);
    });

    test('It should reject excluding user command keyframes while user commands are allowed', () => {
        expect(() => new ParserConfiguration({
            messagePacketTypesExclude: [ MessagePacketType.SVC_USER_COMMAND_KEYFRAME ]
        })).toThrow('requires MessagePacketType.SVC_USER_COMMAND_KEYFRAME');
    });
});
