import { InterceptorStage, MessagePacketType, Parser, ParserConfiguration, Printer } from '@deademx/deadlock';

import DeadlockGameClock from '@deademx/examples-common/data/DeadlockGameClock.js';
import DemoFile from '@deademx/examples-common/data/DemoFile.js';
import DemoProvider from '@deademx/examples-common/data/DemoProvider.js';
import Formatter from '@deademx/examples-common/data/Formatter.js';
import PlayerNames from '@deademx/examples-common/data/PlayerNames.js';

const TEAMS = { 2: 'Amber', 3: 'Sapphire' };

(async () => {
    const reader = await DemoProvider.resolve(DemoFile.DEADLOCK_REPLAY_147726071);

    const parser = new Parser(new ParserConfiguration({
        messagePacketTypes: [
            MessagePacketType.CITADEL_USER_MESSAGE_MID_BOSS_SPAWNED,
            MessagePacketType.CITADEL_USER_MESSAGE_BOSS_KILLED,
            MessagePacketType.SVC_PACKET_ENTITIES
        ],
        entityClasses: [ 'CCitadelGameRulesProxy', 'CCitadelPlayerController', 'CCitadelPlayerPawn', 'CNPC_MidBoss' ]
    }));

    const lines = [ ];

    parser.registerPostInterceptor(InterceptorStage.MESSAGE_PACKET, (demoPacket, messagePacket) => {
        const demo = parser.getDemo();

        const time = Formatter.formatTime(DeadlockGameClock.getSeconds(demo));

        if (messagePacket.is(MessagePacketType.CITADEL_USER_MESSAGE_MID_BOSS_SPAWNED)) {
            lines.push(`[${time}] Spawned`);

            return;
        }

        if (!messagePacket.is(MessagePacketType.CITADEL_USER_MESSAGE_BOSS_KILLED)) {
            return;
        }

        const boss = demo.getEntityByHandle(messagePacket.data.entityKilled);

        if (boss === null || boss.class.name !== 'CNPC_MidBoss') {
            return;
        }

        const killer = demo.getEntityByHandle(messagePacket.data.entityKiller);

        if (killer === null || killer.class.name !== 'CCitadelPlayerPawn') {
            lines.push(`[${time}] Killed by ${PlayerNames.getPlayerNameByPawn(demo, killer)}`);

            return;
        }

        lines.push(`[${time}] Killed by ${PlayerNames.getPlayerNameByPawn(demo, killer)} (${TEAMS[killer.getField('m_iTeamNum')]})`);
    });

    await parser.parse(reader);
    await parser.dispose();

    const printer = new Printer(parser);

    printer.printStats();

    console.log('\n=== Mid boss ===');

    for (const line of lines) {
        console.log(line);
    }
})();
