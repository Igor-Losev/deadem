import { InterceptorStage, MessagePacketType, Parser, ParserConfiguration, Printer } from '@deademx/deadlock';

import DeadlockGameClock from '@deademx/examples-common/data/DeadlockGameClock.js';
import DemoFile from '@deademx/examples-common/data/DemoFile.js';
import DemoProvider from '@deademx/examples-common/data/DemoProvider.js';
import Formatter from '@deademx/examples-common/data/Formatter.js';
import PlayerNames from '@deademx/examples-common/data/PlayerNames.js';

(async () => {
    const reader = await DemoProvider.resolve(DemoFile.DEADLOCK_REPLAY_147726071);

    const parser = new Parser(new ParserConfiguration({
        messagePacketTypes: [ MessagePacketType.CITADEL_USER_MESSAGE_CHAT_MESSAGE, MessagePacketType.SVC_PACKET_ENTITIES ],
        entityClasses: [ 'CCitadelGameRulesProxy' ]
    }));

    const lines = [ ];

    parser.registerPostInterceptor(InterceptorStage.MESSAGE_PACKET, (demoPacket, messagePacket) => {
        if (!messagePacket.is(MessagePacketType.CITADEL_USER_MESSAGE_CHAT_MESSAGE)) {
            return;
        }

        const demo = parser.getDemo();
        const message = messagePacket.data;

        const time = Formatter.formatTime(DeadlockGameClock.getSeconds(demo));
        const channel = message.allChat ? '[ALL]' : '[TEAM]';

        lines.push(`[${time}] ${channel} ${PlayerNames.getPlayerName(demo, message.playerSlot)}: ${message.text}`);
    });

    await parser.parse(reader);
    await parser.dispose();

    const printer = new Printer(parser);

    printer.printStats();

    console.log('\n=== Chat ===');

    for (const line of lines) {
        console.log(line);
    }
})();
