import { Player } from '@deademx/deadlock';

import DemoFile from '@deademx/examples-common/demos/DemoFile.js';
import DeadlockGameClock from '@deademx/examples-common/game/DeadlockGameClock.js';
import DemoProvider from '@deademx/examples-common/demos/DemoProvider.js';
import Formatter from '@deademx/examples-common/output/Formatter.js';

(async () => {
    const reader = await DemoProvider.resolve(DemoFile.DEADLOCK_REPLAY_147726071);

    const player = new Player();

    await player.load(reader);
    await player.seekToTick(player.getLastTick());

    const demo = player.getDemo();

    const gameClock = Formatter.formatTime(DeadlockGameClock.getSeconds(demo));
    const demoClock = Formatter.formatTime(player.getLastTick() * demo.server.tickInterval);

    await player.dispose();

    console.log(`Game finished in: [ ${gameClock} ]. Demo duration [ ${demoClock} ]`);
})();
