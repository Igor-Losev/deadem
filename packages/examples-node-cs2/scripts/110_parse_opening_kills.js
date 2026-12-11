import { InterceptorStage, MessagePacketType, Parser, ParserConfiguration, Printer } from '@deademx/cs2';

import DemoFile from '@deademx/examples-common/demos/DemoFile.js';
import DemoProvider from '@deademx/examples-common/demos/DemoProvider.js';
import Formatter from '@deademx/examples-common/output/Formatter.js';
import PlayerNames from '@deademx/examples-common/game/PlayerNames.js';
import TablePrinter from '@deademx/examples-common/output/TablePrinter.js';

const NO_PLAYER_SLOT = 65535;

(async () => {
    const reader = await DemoProvider.resolve(DemoFile.CS2_REPLAY_20261006_FALCONS_VS_NATUS_VINCERE_M1_INFERNO);

    const parser = new Parser(new ParserConfiguration({
        messagePacketTypes: [ MessagePacketType.GE_SOURCE1_LEGACY_GAME_EVENT ]
    }));

    let openings = [ ];
    let statsBySlot = new Map();

    let round = 0;
    let awaitingOpening = false;

    parser.registerPostInterceptor(InterceptorStage.LEGACY_GAME_EVENT, (demoPacket, messagePacket, event) => {
        if (event.descriptor.name === 'begin_new_match') {
            openings = [ ];
            statsBySlot = new Map();

            round = 0;
            awaitingOpening = false;

            return;
        }

        if (event.descriptor.name === 'round_freeze_end') {
            round += 1;
            awaitingOpening = true;

            return;
        }

        if (event.descriptor.name !== 'player_death' || !awaitingOpening) {
            return;
        }

        const death = event.values;

        if (death.attacker === NO_PLAYER_SLOT || death.attacker === death.userid) {
            return;
        }

        awaitingOpening = false;

        const demo = parser.getDemo();

        const killer = getStats(statsBySlot, demo, death.attacker);
        const victim = getStats(statsBySlot, demo, death.userid);

        killer.kills += 1;
        victim.deaths += 1;

        openings.push({
            round,
            time: Formatter.formatTime(demoPacket.tick / demo.server.tickRate),
            killer: killer.name,
            victim: victim.name,
            weapon: death.weapon
        });
    });

    await parser.parse(reader);
    await parser.dispose();

    const printer = new Printer(parser);

    printer.printStats();

    printOpenings(openings);
    printPlayers(statsBySlot);
})();

function printOpenings(openings) {
    const table = new TablePrinter([ 'Round', 'Time', 'Killer', 'Victim', 'Weapon' ]);

    for (const opening of openings) {
        table.addRow([ opening.round, opening.time, opening.killer, opening.victim, opening.weapon ]);
    }

    console.log('\n=== Opening kills ===');

    table.print();
}

function printPlayers(statsBySlot) {
    const ranked = [ ...statsBySlot.values() ].sort((a, b) => b.kills - a.kills || a.deaths - b.deaths);

    const table = new TablePrinter([ 'Player', 'Kills', 'Deaths', 'Kill %' ]);

    for (const stats of ranked) {
        table.addRow([ stats.name, stats.kills, stats.deaths, `${Math.round(100 * stats.kills / (stats.kills + stats.deaths))}%` ]);
    }

    console.log('\n=== Opening kills by player ===');

    table.print();
}

function getStats(statsBySlot, demo, slot) {
    let stats = statsBySlot.get(slot) || null;

    if (stats === null) {
        stats = { name: PlayerNames.getBySlot(demo, slot), kills: 0, deaths: 0 };

        statsBySlot.set(slot, stats);
    }

    return stats;
}
