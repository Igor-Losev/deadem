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

    test('It should respect an explicit exclusion of the legacy game event list', () => {
        const configuration = new ParserConfiguration({
            messagePacketTypesExclude: [ MessagePacketType.GE_SOURCE1_LEGACY_GAME_EVENT_LIST ]
        });

        expect(configuration.getIsMessagePacketTypeAllowed(MessagePacketType.GE_SOURCE1_LEGACY_GAME_EVENT_LIST.id)).toBe(false);
        expect(configuration.getIsMessagePacketTypeAllowed(MessagePacketType.GE_SOURCE1_LEGACY_GAME_EVENT.id)).toBe(true);
    });
});
