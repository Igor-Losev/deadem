import { Parser } from '@deademx/dota2';

import DemoFile from '@deademx/examples-common/demos/DemoFile.js';
import FingerprintRunner from '@deademx/examples-common/tooling/FingerprintRunner.js';

const runner = new FingerprintRunner(Parser, DemoFile.DOTA2_REPLAY_9107450956, [ 'CDOTAPlayerController' ], 1800);

await runner.run();
