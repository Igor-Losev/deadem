import { Parser } from '@deademx/cs2';

import DemoFile from '@deademx/examples-common/data/DemoFile.js';
import FingerprintRunner from '@deademx/examples-common/data/FingerprintRunner.js';

const runner = new FingerprintRunner(Parser, DemoFile.CS2_REPLAY_20260815_SPIRIT_VS_BIG_M3_MIRAGE, [ 'CCSPlayerController' ], 3840);

await runner.run();
