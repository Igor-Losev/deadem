import { Parser } from '@deademx/cs2';

import DemoFile from '@deademx/examples-common/data/DemoFile.js';
import FingerprintRunner from '@deademx/examples-common/data/FingerprintRunner.js';

const runner = new FingerprintRunner(Parser, DemoFile.CS2_REPLAY_20261126_LYNN_VISION_VS_PARIVISION_M2_DUST2, [ 'CCSPlayerController' ], 3840);

await runner.run();
