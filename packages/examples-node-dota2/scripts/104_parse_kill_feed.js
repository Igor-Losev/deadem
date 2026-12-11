import { InterceptorStage, MessagePacketType, Parser, ParserConfiguration, Printer } from '@deademx/dota2';
import { DOTA_CHAT_MESSAGE } from '@deademx/dota2/proto';

import DemoFile from '@deademx/examples-common/demos/DemoFile.js';
import DemoProvider from '@deademx/examples-common/demos/DemoProvider.js';
import Formatter from '@deademx/examples-common/output/Formatter.js';
import PlayerNames from '@deademx/examples-common/game/PlayerNames.js';
import TablePrinter from '@deademx/examples-common/output/TablePrinter.js';

(async () => {
    const reader = await DemoProvider.resolve(DemoFile.DOTA2_REPLAY_9107450956);

    const parser = new Parser(new ParserConfiguration({
        messagePacketTypes: [ MessagePacketType.DOTA_UM_CHAT_EVENT, MessagePacketType.SVC_PACKET_ENTITIES ],
        entityClasses: [ 'CDOTA_PlayerResource' ]
    }));

    const table = new TablePrinter([ 'Time', 'Killer', 'Victim', 'Gold' ]);

    parser.registerPostInterceptor(InterceptorStage.MESSAGE_PACKET, (demoPacket, messagePacket) => {
        if (!messagePacket.is(MessagePacketType.DOTA_UM_CHAT_EVENT) || messagePacket.data.type !== DOTA_CHAT_MESSAGE.CHAT_MESSAGE_HERO_KILL) {
            return;
        }

        const demo = parser.getDemo();
        const kill = messagePacket.data;

        const killer = PlayerNames.getByPlayerId(demo, kill.playerid2);
        const victim = PlayerNames.getByPlayerId(demo, kill.playerid1);

        table.addRow([ Formatter.formatTime(kill.time), killer, victim, Formatter.formatNumber(kill.value) ]);
    });

    await parser.parse(reader);
    await parser.dispose();

    const printer = new Printer(parser);

    printer.printStats();

    console.log('\n=== Kill feed ===');

    table.print();
})();
