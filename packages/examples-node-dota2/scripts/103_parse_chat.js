import { InterceptorStage, MessagePacketType, Parser, ParserConfiguration, Printer } from '@deademx/dota2';

import DemoFile from '@deademx/examples-common/demos/DemoFile.js';
import DemoProvider from '@deademx/examples-common/demos/DemoProvider.js';
import DotaGameClock from '@deademx/examples-common/game/DotaGameClock.js';
import Formatter from '@deademx/examples-common/output/Formatter.js';
import PlayerNames from '@deademx/examples-common/game/PlayerNames.js';

(async () => {
    const reader = await DemoProvider.resolve(DemoFile.DOTA2_REPLAY_9107450956);

    const parser = new Parser(new ParserConfiguration({
        messagePacketTypes: [ MessagePacketType.DOTA_UM_CHAT_MESSAGE, MessagePacketType.SVC_PACKET_ENTITIES ],
        entityClasses: [ 'CDOTAGamerulesProxy', 'CDOTA_PlayerResource' ]
    }));

    const lines = [ ];

    parser.registerPostInterceptor(InterceptorStage.MESSAGE_PACKET, (demoPacket, messagePacket) => {
        if (!messagePacket.is(MessagePacketType.DOTA_UM_CHAT_MESSAGE)) {
            return;
        }

        const demo = parser.getDemo();
        const message = messagePacket.data;

        const seconds = DotaGameClock.getSeconds(demo);
        const time = seconds === null ? '--:--' : Formatter.formatTime(seconds);

        lines.push(`[${time}] ${PlayerNames.getByPlayerId(demo, message.sourcePlayerId)}: ${message.messageText}`);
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
