/** @import { CMsgPlayerInfo } from '@deademx/cs2/proto' */

import { InterceptorStage, MessagePacketType, Parser, ParserConfiguration, Printer, StringTableType } from '@deademx/cs2';

import DemoFile from '@deademx/examples-common/data/DemoFile.js';

import DemoProvider from '@deademx/examples-common/data/DemoProvider.js';

const NO_PLAYER_SLOT = 65535;
const HITGROUP_HEAD = 1;

(async () => {
    const reader = await DemoProvider.resolve(DemoFile.CS2_REPLAY_20261006_FALCONS_VS_NATUS_VINCERE_M1_INFERNO);

    const parser = new Parser(new ParserConfiguration({
        messagePacketTypes: [ MessagePacketType.GE_SOURCE1_LEGACY_GAME_EVENT ]
    }));

    const stats = new Map();

    parser.registerPostInterceptor(InterceptorStage.LEGACY_GAME_EVENT, (demoPacket, messagePacket, event) => {
        if (event.descriptor.name !== 'player_hurt') {
            return;
        }

        const hurt = /** @type {PlayerHurtValues} */ (event.values);

        if (hurt.attacker === NO_PLAYER_SLOT || hurt.attacker === hurt.userid) {
            return;
        }

        if (!stats.has(hurt.attacker)) {
            stats.set(hurt.attacker, { slot: hurt.attacker, name: getPlayerName(parser, hurt.attacker), hits: 0, damage: 0, headHits: 0, byWeapon: new Map() });
        }

        const row = stats.get(hurt.attacker);

        row.hits += 1;
        row.damage += hurt.dmg_health;

        if (hurt.hitgroup === HITGROUP_HEAD) {
            row.headHits += 1;
        }

        row.byWeapon.set(hurt.weapon, (row.byWeapon.get(hurt.weapon) || 0) + hurt.dmg_health);
    });

    await parser.parse(reader);
    await parser.dispose();

    const ranked = [ ...stats.values() ].sort((a, b) => b.damage - a.damage || a.slot - b.slot);

    console.log('\n=== Damage dealt ===');
    console.log(`${'Player'.padEnd(20)} ${'Hits'.padStart(5)} ${'Dmg'.padStart(6)} ${'HS%'.padStart(5)} ${'Avg/Hit'.padStart(8)}  Top weapons`);

    for (const row of ranked) {
        const headshotPct = `${Math.round(100 * row.headHits / row.hits)}%`;
        const avgPerHit = (row.damage / row.hits).toFixed(1);

        const topWeapons = [ ...row.byWeapon.entries() ]
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3)
            .map(([ weapon, damage ]) => `${weapon}:${damage}`)
            .join(', ');

        console.log(`${row.name.padEnd(20)} ${String(row.hits).padStart(5)} ${String(row.damage).padStart(6)} ${headshotPct.padStart(5)} ${avgPerHit.padStart(8)}  ${topWeapons}`);
    }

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
 * @typedef {{ attacker: number, userid: number, dmg_health: number, hitgroup: number, weapon: string }} PlayerHurtValues
 */
