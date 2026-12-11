import { MessagePacketType, Parser, ParserConfiguration, Printer } from '@deademx/deadlock';

import DemoFile from '@deademx/examples-common/demos/DemoFile.js';
import DemoProvider from '@deademx/examples-common/demos/DemoProvider.js';

(async () => {
    const reader = await DemoProvider.resolve(DemoFile.DEADLOCK_REPLAY_147726071);

    const parser = new Parser(new ParserConfiguration({
        messagePacketTypesExclude: [ MessagePacketType.SVC_PACKET_ENTITIES ]
    }));

    await parser.parse(reader);
    await parser.dispose();

    const printer = new Printer(parser);

    printer.printStats();
})();
