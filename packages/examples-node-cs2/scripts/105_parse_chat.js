import { InterceptorStage, MessagePacketType, Parser, ParserConfiguration, Printer } from '@deademx/cs2';

import DemoFile from '@deademx/examples-common/demos/DemoFile.js';
import DemoProvider from '@deademx/examples-common/demos/DemoProvider.js';
import Formatter from '@deademx/examples-common/output/Formatter.js';

const CHAT_CHANNELS = {
    Cstrike_Chat_All: '[ALL]',
    Cstrike_Chat_AllDead: '[DEAD]',
    Cstrike_Chat_AllSpec: '[SPEC]',
    Cstrike_Chat_CT: '[CT]',
    Cstrike_Chat_CT_Dead: '[CT DEAD]',
    Cstrike_Chat_T: '[T]',
    Cstrike_Chat_T_Dead: '[T DEAD]'
};

(async () => {
    const reader = await DemoProvider.resolve(DemoFile.CS2_REPLAY_20261006_FALCONS_VS_NATUS_VINCERE_M1_INFERNO);

    const parser = new Parser(new ParserConfiguration({
        messagePacketTypes: [ MessagePacketType.USER_MESSAGE_SAY_TEXT_2 ]
    }));

    const lines = [ ];

    parser.registerPostInterceptor(InterceptorStage.MESSAGE_PACKET, (demoPacket, messagePacket) => {
        if (!messagePacket.is(MessagePacketType.USER_MESSAGE_SAY_TEXT_2)) {
            return;
        }

        const message = messagePacket.data;

        const time = Formatter.formatTime(demoPacket.tick / parser.getDemo().server.tickRate);
        const channel = CHAT_CHANNELS[message.messagename] || message.messagename;
        const name = message.param1;
        const text = message.param2;

        lines.push(`[${time}] ${channel} ${name}: ${text}`);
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
