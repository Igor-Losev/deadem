/** @import { CMsgPlayerInfo } from '@deademx/cs2/proto' */

import { InterceptorStage, MessagePacketType, Parser, ParserConfiguration, Printer, StringTableType } from '@deademx/cs2';

import DemoFile from '@deademx/examples-common/data/DemoFile.js';

import DemoProvider from '@deademx/examples-common/data/DemoProvider.js';

const NO_PLAYER_SLOT = 65535;

(async () => {
    const reader = await DemoProvider.resolve(DemoFile.CS2_REPLAY_20261006_FALCONS_VS_NATUS_VINCERE_M1_INFERNO);

    const parser = new Parser(new ParserConfiguration({
        messagePacketTypes: [ MessagePacketType.GE_SOURCE1_LEGACY_GAME_EVENT ]
    }));

    parser.registerPostInterceptor(InterceptorStage.LEGACY_GAME_EVENT, (demoPacket, messagePacket, event) => {
        if (event.descriptor.name !== 'player_death') {
            return;
        }

        const death = /** @type {PlayerDeathValues} */ (event.values);

        let attackerName = 'world';

        if (death.attacker !== NO_PLAYER_SLOT) {
            attackerName = getPlayerName(parser, death.attacker);
        }

        const victimName = getPlayerName(parser, death.userid);

        const flags = [ ];

        if (death.headshot) {
            flags.push('HS');
        }

        if (death.noscope) {
            flags.push('NS');
        }

        if (death.attackerblind) {
            flags.push('BLIND');
        }

        if (death.thrusmoke) {
            flags.push('SMOKE');
        }

        if (death.penetrated > 0) {
            flags.push(`WB×${death.penetrated}`);
        }

        let line = `${attackerName.padEnd(20)} → ${victimName.padEnd(20)} ${death.weapon.padEnd(12)} ${death.distance.toFixed(1).padStart(6)}m`;

        if (flags.length > 0) {
            line += ` [${flags.join(',')}]`;
        }

        if (death.assister !== NO_PLAYER_SLOT) {
            line += ` + ${getPlayerName(parser, death.assister)}`;

            if (death.assistedflash) {
                line += ' (flash)';
            }
        }

        console.log(line);
    });

    await parser.parse(reader);
    await parser.dispose();

    const printer = new Printer(parser);

    printer.printStats();
})();

/**
 * Game events identify players by slot: the userinfo string table entry with the same id.
 *
 * @param {Parser} parser
 * @param {number} slot
 * @returns {string}
 */
function getPlayerName(parser, slot) {
    const userInfo = parser.getDemo().stringTableContainer.getByType(StringTableType.USER_INFO);
    const player = /** @type {CMsgPlayerInfo|null} */ (userInfo?.getEntryById(slot)?.value ?? null);

    return player?.name || `slot ${slot}`;
}

/**
 * @typedef {{
 *     attacker: number,
 *     userid: number,
 *     assister: number,
 *     weapon: string,
 *     distance: number,
 *     penetrated: number,
 *     headshot: boolean,
 *     noscope: boolean,
 *     attackerblind: boolean,
 *     thrusmoke: boolean,
 *     assistedflash: boolean
 * }} PlayerDeathValues
 */
