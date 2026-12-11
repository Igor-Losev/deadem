import { InterceptorStage, MessagePacketType, Parser, ParserConfiguration, Printer } from '@deademx/deadlock';

import DeadlockGameClock from '@deademx/examples-common/data/DeadlockGameClock.js';
import DemoFile from '@deademx/examples-common/data/DemoFile.js';
import DemoProvider from '@deademx/examples-common/data/DemoProvider.js';
import Formatter from '@deademx/examples-common/data/Formatter.js';
import PlayerNames from '@deademx/examples-common/data/PlayerNames.js';
import TablePrinter from '@deademx/examples-common/data/TablePrinter.js';

(async () => {
    const reader = await DemoProvider.resolve(DemoFile.DEADLOCK_REPLAY_147726071);

    const parser = new Parser(new ParserConfiguration({
        messagePacketTypes: [ MessagePacketType.CITADEL_USER_MESSAGE_HERO_KILLED, MessagePacketType.SVC_PACKET_ENTITIES ],
        entityClasses: [ 'CCitadelGameRulesProxy', 'CCitadelPlayerController', 'CCitadelPlayerPawn' ]
    }));

    const table = new TablePrinter([ 'Time', 'Killer', 'Victim', 'Souls', 'Assists' ]);

    parser.registerPostInterceptor(InterceptorStage.MESSAGE_PACKET, (demoPacket, messagePacket) => {
        if (!messagePacket.is(MessagePacketType.CITADEL_USER_MESSAGE_HERO_KILLED)) {
            return;
        }

        const demo = parser.getDemo();
        const kill = messagePacket.data;

        const time = Formatter.formatTime(DeadlockGameClock.getSeconds(demo));
        const assists = kill.entindexAssisters.map(index => PlayerNames.getPlayerNameByPawn(demo, demo.getEntity(index))).join(', ');

        const killer = PlayerNames.getPlayerNameByPawn(demo, demo.getEntity(kill.entindexScorer));
        const victim = PlayerNames.getPlayerNameByPawn(demo, demo.getEntity(kill.entindexVictim));

        table.addRow([ time, killer, victim, Formatter.formatNumber(kill.killfeedGold), assists ]);
    });

    await parser.parse(reader);
    await parser.dispose();

    const printer = new Printer(parser);

    printer.printStats();

    console.log('\n=== Kill feed ===');

    table.print();
})();
