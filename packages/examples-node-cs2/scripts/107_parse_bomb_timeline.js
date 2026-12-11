import { InterceptorStage, MessagePacketType, Parser, ParserConfiguration, Printer } from '@deademx/cs2';

import DemoFile from '@deademx/examples-common/data/DemoFile.js';
import DemoProvider from '@deademx/examples-common/data/DemoProvider.js';
import Formatter from '@deademx/examples-common/data/Formatter.js';
import PlayerNames from '@deademx/examples-common/data/PlayerNames.js';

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
    const lines = [ ];

    parser.registerPostInterceptor(InterceptorStage.LEGACY_GAME_EVENT, (demoPacket, messagePacket, event) => {
        const name = event.descriptor.name;

        if (!BOMB_EVENTS.has(name)) {
            return;
        }

        counts.set(name, (counts.get(name) || 0) + 1);

        const bomb = event.values;
        const demo = parser.getDemo();

        const time = Formatter.formatTime(demoPacket.tick / demo.server.tickRate);
        const player = getBombPlayerName(demo, bomb);

        let line = `[${time}] ${name.padEnd(16)} ${player}`;

        if (bomb.site !== undefined) {
            line += ` site=${bomb.site}`;
        }

        lines.push(line);
    });

    await parser.parse(reader);
    await parser.dispose();

    const printer = new Printer(parser);

    printer.printStats();

    console.log('\n=== Bomb timeline ===');

    for (const line of lines) {
        console.log(line);
    }

    console.log('\n=== Summary ===');

    for (const name of BOMB_EVENTS) {
        console.log(`  ${name.padEnd(16)} ${counts.get(name) || 0}`);
    }
})();

function getBombPlayerName(demo, bomb) {
    if (bomb.userid !== undefined) {
        return PlayerNames.getPlayerName(demo, bomb.userid);
    }

    if (bomb.userid_pawn !== undefined) {
        return getPawnPlayerName(demo, bomb.userid_pawn);
    }

    return 'unknown';
}

function getPawnPlayerName(demo, pawnHandle) {
    const fallback = `pawn ${pawnHandle}`;

    const pawn = demo.getEntityByHandle(pawnHandle);

    if (pawn === null) {
        return fallback;
    }

    const controller = demo.getEntityByHandle(pawn.getField('m_hOriginalController'));

    if (controller === null) {
        return fallback;
    }

    return controller.getField('m_iszPlayerName');
}
