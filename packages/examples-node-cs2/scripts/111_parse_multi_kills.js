import { InterceptorStage, MessagePacketType, Parser, ParserConfiguration, Printer } from '@deademx/cs2';

import DemoFile from '@deademx/examples-common/demos/DemoFile.js';
import DemoProvider from '@deademx/examples-common/demos/DemoProvider.js';
import Formatter from '@deademx/examples-common/output/Formatter.js';
import PlayerNames from '@deademx/examples-common/game/PlayerNames.js';
import TablePrinter from '@deademx/examples-common/output/TablePrinter.js';

const NO_PLAYER_SLOT = 65535;
const MIN_KILLS = 3;

const LABELS = { 3: '3k', 4: '4k', 5: 'ace' };

(async () => {
    const reader = await DemoProvider.resolve(DemoFile.CS2_REPLAY_20261006_FALCONS_VS_NATUS_VINCERE_M1_INFERNO);

    const parser = new Parser(new ParserConfiguration({
        messagePacketTypes: [ MessagePacketType.GE_SOURCE1_LEGACY_GAME_EVENT ]
    }));

    let highlights = [ ];

    let round = 0;
    let killsBySlot = new Map();

    parser.registerPostInterceptor(InterceptorStage.LEGACY_GAME_EVENT, (demoPacket, messagePacket, event) => {
        if (event.descriptor.name === 'begin_new_match') {
            highlights = [ ];

            round = 0;
            killsBySlot = new Map();

            return;
        }

        if (event.descriptor.name === 'round_freeze_end') {
            round += 1;
            killsBySlot = new Map();

            return;
        }

        if (event.descriptor.name !== 'player_death' || round === 0) {
            return;
        }

        const death = event.values;

        if (death.attacker === NO_PLAYER_SLOT || death.attacker === death.userid) {
            return;
        }

        const demo = parser.getDemo();

        let kills = killsBySlot.get(death.attacker) || null;

        if (kills === null) {
            kills = { name: PlayerNames.getBySlot(demo, death.attacker), times: [ ] };

            killsBySlot.set(death.attacker, kills);
        }

        kills.times.push(demoPacket.tick / demo.server.tickRate);

        if (kills.times.length === MIN_KILLS) {
            highlights.push({ round, kills });
        }
    });

    await parser.parse(reader);
    await parser.dispose();

    const printer = new Printer(parser);

    printer.printStats();

    printHighlights(highlights);
})();

function printHighlights(highlights) {
    const table = new TablePrinter([ 'Round', 'Player', 'Kills', 'From', 'To' ]);

    for (const highlight of highlights) {
        const times = highlight.kills.times;

        table.addRow([ highlight.round, highlight.kills.name, LABELS[times.length], Formatter.formatTime(times[0]), Formatter.formatTime(times[times.length - 1]) ]);
    }

    console.log('\n=== Multi-kills ===');

    table.print();
}
