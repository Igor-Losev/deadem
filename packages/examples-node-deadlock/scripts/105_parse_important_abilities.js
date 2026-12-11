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
        messagePacketTypes: [ MessagePacketType.CITADEL_USER_MESSAGE_IMPORTANT_ABILITY_USED, MessagePacketType.SVC_PACKET_ENTITIES ],
        entityClasses: [ 'CCitadelGameRulesProxy', 'CCitadelPlayerController', 'CCitadelPlayerPawn' ]
    }));

    const table = new TablePrinter([ 'Time', 'Player', 'Ability' ]);

    parser.registerPostInterceptor(InterceptorStage.MESSAGE_PACKET, (demoPacket, messagePacket) => {
        if (!messagePacket.is(MessagePacketType.CITADEL_USER_MESSAGE_IMPORTANT_ABILITY_USED)) {
            return;
        }

        const demo = parser.getDemo();

        const time = Formatter.formatTime(DeadlockGameClock.getSeconds(demo));

        table.addRow([ time, PlayerNames.getPlayerNameByPawn(demo, demo.getEntityByHandle(messagePacket.data.caster)), messagePacket.data.abilityName ]);
    });

    await parser.parse(reader);
    await parser.dispose();

    const printer = new Printer(parser);

    printer.printStats();

    console.log('\n=== Important abilities used ===');

    table.print();
})();
