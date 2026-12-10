/** @import { CMsgPlayerInfo } from '@deademx/cs2/proto' */

import { InterceptorStage, MessagePacketType, Parser, ParserConfiguration, Printer, StringTableType } from '@deademx/cs2';

import DemoFile from '@deademx/examples-common/data/DemoFile.js';

import DemoProvider from '@deademx/examples-common/data/DemoProvider.js';

const BOMB_EVENTS = new Set([ 'bomb_pickup', 'bomb_dropped', 'bomb_planted', 'bomb_defused', 'bomb_exploded' ]);

(async () => {
    const reader = await DemoProvider.resolve(DemoFile.CS2_REPLAY_20261006_FALCONS_VS_NATUS_VINCERE_M1_INFERNO);

    const parser = new Parser(new ParserConfiguration({
        messagePacketTypes: [
            MessagePacketType.GE_SOURCE1_LEGACY_GAME_EVENT,
            MessagePacketType.SVC_PACKET_ENTITIES
        ],
        entityClasses: [ 'CCSPlayerController', 'CCSPlayerPawn' ]
    }));

    const counts = new Map();

    /** @type {Array<{ name: string, bomb: BombEventValues }>} */
    let pending = [ ];

    parser.registerPostInterceptor(InterceptorStage.LEGACY_GAME_EVENT, (demoPacket, messagePacket, event) => {
        const name = event.descriptor.name;

        if (!BOMB_EVENTS.has(name)) {
            return;
        }

        counts.set(name, (counts.get(name) || 0) + 1);

        pending.push({ name, bomb: /** @type {BombEventValues} */ (event.values) });
    });

    parser.registerPostInterceptor(InterceptorStage.DEMO_PACKET, () => {
        for (const { name, bomb } of pending) {
            let line = `${name.padEnd(16)} ${getBombPlayerName(parser, bomb)}`;

            if (bomb.site !== undefined) {
                line += ` site=${bomb.site}`;
            }

            console.log(line);
        }

        pending = [ ];
    });

    await parser.parse(reader);
    await parser.dispose();

    console.log('\n=== Summary ===');

    for (const name of BOMB_EVENTS) {
        console.log(`  ${name.padEnd(16)} ${counts.get(name) || 0}`);
    }

    const printer = new Printer(parser);

    printer.printStats();
})();

/**
 * Bomb events name the player by slot, or only by pawn handle.
 *
 * @param {Parser} parser
 * @param {BombEventValues} bomb
 * @returns {string}
 */
function getBombPlayerName(parser, bomb) {
    if (bomb.userid !== undefined) {
        return getPlayerName(parser, bomb.userid);
    }

    if (bomb.userid_pawn !== undefined) {
        return getPawnPlayerName(parser, bomb.userid_pawn);
    }

    return 'unknown';
}

/**
 * @param {Parser} parser
 * @param {number} pawnHandle
 * @returns {string}
 */
function getPawnPlayerName(parser, pawnHandle) {
    const demo = parser.getDemo();
    const pawn = demo.getEntityByHandle(pawnHandle);

    if (pawn === null) {
        return `pawn ${pawnHandle}`;
    }

    const controller = demo.getEntityByHandle(/** @type {number} */ (pawn.getField('m_hController')));

    if (controller === null) {
        return `pawn ${pawnHandle}`;
    }

    return controller.getField('m_iszPlayerName');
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
 * @typedef {{ userid?: number, userid_pawn?: number, site?: number }} BombEventValues
 */
