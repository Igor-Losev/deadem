import { DemoSource, Parser, ParserConfiguration, Printer } from '@deademx/deadlock';

import DemoFile from '@deademx/examples-common/demos/DemoFile.js';
import DemoProvider from '@deademx/examples-common/demos/DemoProvider.js';

(async () => {
    const parserConfiguration = ParserConfiguration.DEFAULT;
    const parser = new Parser(parserConfiguration);
    const printer = new Printer(parser);

    const readable = await DemoProvider.read(DemoFile.DEADLOCK_BROADCAST_38625795);

    await parser.parse(readable, DemoSource.HTTP_BROADCAST);

    printer.printStats();
})();

