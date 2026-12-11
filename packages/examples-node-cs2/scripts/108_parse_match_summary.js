import { InterceptorStage, MessagePacketType, Parser, ParserConfiguration, Printer } from '@deademx/cs2';

import DemoFile from '@deademx/examples-common/demos/DemoFile.js';
import DemoProvider from '@deademx/examples-common/demos/DemoProvider.js';
import PlayerNames from '@deademx/examples-common/game/PlayerNames.js';
import TablePrinter from '@deademx/examples-common/output/TablePrinter.js';

const NO_PLAYER_SLOT = 65535;

(async () => {
    const reader = await DemoProvider.resolve(DemoFile.CS2_REPLAY_20261006_FALCONS_VS_NATUS_VINCERE_M1_INFERNO);

    const parser = new Parser(new ParserConfiguration({
        messagePacketTypes: [ MessagePacketType.GE_SOURCE1_LEGACY_GAME_EVENT ]
    }));

    const statsBySlot = new Map();

    parser.registerPostInterceptor(InterceptorStage.LEGACY_GAME_EVENT, (demoPacket, messagePacket, event) => {
        if (event.descriptor.name !== 'player_death') {
            return;
        }

        const death = event.values;
        const demo = parser.getDemo();

        if (death.attacker !== NO_PLAYER_SLOT && death.attacker !== death.userid) {
            const attacker = getStats(statsBySlot, demo, death.attacker);

            attacker.kills += 1;

            if (death.headshot) {
                attacker.headshots += 1;
            }
        }

        getStats(statsBySlot, demo, death.userid).deaths += 1;

        if (death.assister !== NO_PLAYER_SLOT) {
            getStats(statsBySlot, demo, death.assister).assists += 1;
        }
    });

    await parser.parse(reader);
    await parser.dispose();

    const printer = new Printer(parser);

    printer.printStats();

    printScoreboard(statsBySlot);
})();

function printScoreboard(statsBySlot) {
    const ranked = [ ...statsBySlot.values() ]
        .filter(stats => stats.kills > 0 || stats.deaths > 0)
        .sort((a, b) => b.kills - a.kills || a.slot - b.slot);

    const table = new TablePrinter([ 'Player', 'K', 'D', 'A', 'HS%', 'K/D' ]);

    for (const stats of ranked) {
        table.addRow([ stats.name, stats.kills, stats.deaths, stats.assists, getHeadshotPercent(stats), getKillDeathRatio(stats) ]);
    }

    console.log('\n=== Scoreboard ===');

    table.print();
}

function getHeadshotPercent(stats) {
    if (stats.kills === 0) {
        return '—';
    }

    return `${Math.round(100 * stats.headshots / stats.kills)}%`;
}

function getKillDeathRatio(stats) {
    if (stats.deaths === 0) {
        return stats.kills.toFixed(2);
    }

    return (stats.kills / stats.deaths).toFixed(2);
}

function getStats(statsBySlot, demo, slot) {
    let stats = statsBySlot.get(slot) || null;

    if (stats === null) {
        stats = { slot, name: PlayerNames.getBySlot(demo, slot), kills: 0, deaths: 0, assists: 0, headshots: 0 };

        statsBySlot.set(slot, stats);
    }

    return stats;
}
