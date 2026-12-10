/** @import { CCSUsrMsg_EndOfMatchAllPlayersData, CMsgPlayerInfo } from '@deademx/cs2/proto' */

import { InterceptorStage, MessagePacketType, Parser, ParserConfiguration, Printer, StringTableType } from '@deademx/cs2';

import DemoFile from '@deademx/examples-common/data/DemoFile.js';

import DemoProvider from '@deademx/examples-common/data/DemoProvider.js';

const NO_PLAYER_SLOT = 65535;

(async () => {
    const reader = await DemoProvider.resolve(DemoFile.CS2_REPLAY_20261006_FALCONS_VS_NATUS_VINCERE_M1_INFERNO);

    const parser = new Parser(new ParserConfiguration({
        messagePacketTypes: [
            MessagePacketType.GE_SOURCE1_LEGACY_GAME_EVENT,
            MessagePacketType.CS_UM_END_OF_MATCH_ALL_PLAYERS_DATA
        ]
    }));

    /** @type {Map<number, PlayerStats>} */
    const stats = new Map();

    /** @type {CCSUsrMsg_EndOfMatchAllPlayersData|null} */
    let matchEnd = null;

    parser.registerPostInterceptor(InterceptorStage.MESSAGE_PACKET, (demoPacket, messagePacket) => {
        if (messagePacket.is(MessagePacketType.CS_UM_END_OF_MATCH_ALL_PLAYERS_DATA)) {
            matchEnd = messagePacket.data;
        }
    });

    parser.registerPostInterceptor(InterceptorStage.LEGACY_GAME_EVENT, (demoPacket, messagePacket, event) => {
        if (event.descriptor.name !== 'player_death') {
            return;
        }

        const death = /** @type {PlayerDeathValues} */ (event.values);

        if (death.attacker !== NO_PLAYER_SLOT && death.attacker !== death.userid) {
            const attacker = getStats(stats, parser, death.attacker);

            attacker.kills += 1;

            if (death.headshot) {
                attacker.headshots += 1;
            }
        }

        getStats(stats, parser, death.userid).deaths += 1;

        if (death.assister !== NO_PLAYER_SLOT) {
            getStats(stats, parser, death.assister).assists += 1;
        }
    });

    await parser.parse(reader);
    await parser.dispose();

    const ranked = [ ...stats.values() ]
        .filter(row => row.kills > 0 || row.deaths > 0)
        .sort((a, b) => b.kills - a.kills || a.slot - b.slot);

    console.log('\n=== Scoreboard ===');
    console.log(`${'Player'.padEnd(20)} ${'K'.padStart(4)} ${'D'.padStart(4)} ${'A'.padStart(4)} ${'HS%'.padStart(5)} ${'K/D'.padStart(6)}`);

    for (const row of ranked) {
        let headshotPct = '—';

        if (row.kills > 0) {
            headshotPct = `${Math.round(100 * row.headshots / row.kills)}%`;
        }

        let kd;

        if (row.deaths > 0) {
            kd = (row.kills / row.deaths).toFixed(2);
        } else {
            kd = row.kills.toFixed(2);
        }

        console.log(`${row.name.padEnd(20)} ${String(row.kills).padStart(4)} ${String(row.deaths).padStart(4)} ${String(row.assists).padStart(4)} ${headshotPct.padStart(5)} ${kd.padStart(6)}`);
    }

    if (matchEnd !== null && Array.isArray(matchEnd.allplayerdata)) {
        console.log('\n=== Match-end accolades ===');

        for (const player of matchEnd.allplayerdata) {
            if (player.nomination !== null && player.nomination !== undefined) {
                console.log(`  ${player.name.padEnd(20)} accolade=${player.nomination.eaccolade} value=${player.nomination.value} position=${player.nomination.position}`);
            }
        }
    }

    const printer = new Printer(parser);

    printer.printStats();
})();

/**
 * @param {Map<number, PlayerStats>} stats
 * @param {Parser} parser
 * @param {number} slot
 * @returns {PlayerStats}
 */
function getStats(stats, parser, slot) {
    if (!stats.has(slot)) {
        stats.set(slot, { slot, name: getPlayerName(parser, slot), kills: 0, deaths: 0, assists: 0, headshots: 0 });
    }

    return /** @type {PlayerStats} */ (stats.get(slot));
}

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
 * @typedef {{ attacker: number, userid: number, assister: number, headshot: boolean }} PlayerDeathValues
 * @typedef {{ slot: number, name: string, kills: number, deaths: number, assists: number, headshots: number }} PlayerStats
 */
