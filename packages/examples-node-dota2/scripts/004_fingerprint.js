import { Parser } from '@deademx/dota2';

import DemoFile from '@deademx/examples-common/data/DemoFile.js';
import FingerprintRunner from '@deademx/examples-common/data/FingerprintRunner.js';

const runner = new FingerprintRunner(Parser, DemoFile.DOTA2_REPLAY_8783006717, [ 'CDOTAPlayerController' ], 1800);

await runner.run();
