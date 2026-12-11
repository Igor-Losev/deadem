import { ConsoleCommandType, Cutter, CutterConfiguration, Logger } from '@deademx/deadlock';

import DemoFile from '@deademx/examples-common/demos/DemoFile.js';
import DemoProvider from '@deademx/examples-common/demos/DemoProvider.js';
import FileSystem from '@deademx/examples-common/core/FileSystem.js';

// Final push (22:22-23:02): double kill by empty dreams (slot 7) at ticks 86582 and 86750.
const TICK_RATE = 64;
const TARGET_TICK = 86582;

const WINDOW_BEFORE_TICKS = TICK_RATE * 10;
const WINDOW_AFTER_TICKS = TICK_RATE * 30;

const PLAYER_SLOT = 7;

(async () => {
    const demoFile = DemoFile.DEADLOCK_REPLAY_147726071;
    const getReader = () => DemoProvider.resolve(demoFile);

    const cutter = new Cutter(CutterConfiguration.DEFAULT, Logger.CONSOLE_INFO);

    await cutter.index(await getReader());

    const from = TARGET_TICK - WINDOW_BEFORE_TICKS;
    const to = TARGET_TICK + WINDOW_AFTER_TICKS;

    const buffer = await cutter.cut(await getReader(), from, to, [
        ConsoleCommandType.SPEC_PLAYER.create(PLAYER_SLOT)
    ]);

    const outputPath = `./${demoFile.id}-${from}-${to}.dem`;

    FileSystem.writeFile(outputPath, buffer);

    console.log(`Saved [ ${outputPath} ] (${(buffer.length / (1024 * 1024)).toFixed(2)} MB)`);
})();
