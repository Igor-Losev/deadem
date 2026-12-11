import { Parser } from '@deademx/deadlock';

import DemoFile from '@deademx/examples-common/demos/DemoFile.js';
import ProfileRunner from '@deademx/examples-common/tooling/ProfileRunner.js';

await ProfileRunner({
    Parser,
    demoFile: DemoFile.DEADLOCK_REPLAY_75438101
});
