import { Parser } from '@deademx/deadlock';

import DemoFile from '@deademx/examples-common/demos/DemoFile.js';
import FingerprintRunner from '@deademx/examples-common/tooling/FingerprintRunner.js';

const runner = new FingerprintRunner(Parser, DemoFile.DEADLOCK_REPLAY_143765824, [ 'CCitadelPlayerController' ], 3840);

await runner.run();
