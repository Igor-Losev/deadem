import { InterceptorStage, MessagePacketType, Parser, ParserConfiguration, Printer } from '@deademx/deadlock';

import DeadlockGameClock from '@deademx/examples-common/game/DeadlockGameClock.js';
import DemoFile from '@deademx/examples-common/demos/DemoFile.js';
import DemoProvider from '@deademx/examples-common/demos/DemoProvider.js';
import Formatter from '@deademx/examples-common/output/Formatter.js';
import TablePrinter from '@deademx/examples-common/output/TablePrinter.js';

const OBJECTIVES = {
    CNPC_TrooperBoss: 'Guardian',
    CNPC_Boss_Tier2: 'Walker',
    CNPC_BarrackBoss: 'Base Guardian',
    CCitadel_Destroyable_Building: 'Shrine',
    CNPC_Boss_Tier3: 'Patron'
};

const LANES = { 1: 'Yellow', 3: 'Green', 4: 'Blue', 6: 'Purple' };
const TEAMS = { 2: 'Amber', 3: 'Sapphire' };

(async () => {
    const reader = await DemoProvider.resolve(DemoFile.DEADLOCK_REPLAY_147726071);

    const parser = new Parser(new ParserConfiguration({
        messagePacketTypes: [ MessagePacketType.CITADEL_USER_MESSAGE_BOSS_KILLED, MessagePacketType.SVC_PACKET_ENTITIES ],
        entityClasses: [ 'CCitadelGameRulesProxy', ...Object.keys(OBJECTIVES) ]
    }));

    const table = new TablePrinter([ 'Time', 'Team', 'Objective', 'Lane' ]);

    parser.registerPostInterceptor(InterceptorStage.MESSAGE_PACKET, (demoPacket, messagePacket) => {
        if (!messagePacket.is(MessagePacketType.CITADEL_USER_MESSAGE_BOSS_KILLED)) {
            return;
        }

        const demo = parser.getDemo();
        const objective = demo.getEntityByHandle(messagePacket.data.entityKilled);

        if (objective === null || OBJECTIVES[objective.class.name] === undefined) {
            return;
        }

        const time = Formatter.formatTime(DeadlockGameClock.getSeconds(demo));
        const lane = LANES[objective.getField('m_iLane')] || '—';

        table.addRow([ time, TEAMS[messagePacket.data.objectiveTeam], OBJECTIVES[objective.class.name], lane ]);
    });

    await parser.parse(reader);
    await parser.dispose();

    const printer = new Printer(parser);

    printer.printStats();

    console.log('\n=== Objectives destroyed, by the team that lost them ===');

    table.print();
})();
