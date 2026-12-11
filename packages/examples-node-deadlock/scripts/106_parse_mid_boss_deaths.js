/** @import { Demo, Entity } from '@deademx/deadlock' */

import { InterceptorStage, MessagePacketType, Parser, ParserConfiguration, Printer } from '@deademx/deadlock';

import DemoFile from '@deademx/examples-common/data/DemoFile.js';
import DeadlockGameClock from '@deademx/examples-common/data/DeadlockGameClock.js';

import DemoProvider from '@deademx/examples-common/data/DemoProvider.js';
import Formatter from '@deademx/examples-common/data/Formatter.js';

(async () => {
    const reader = await DemoProvider.resolve(DemoFile.DEADLOCK_REPLAY_112633589);

    const parser = new Parser(new ParserConfiguration({
        messagePacketTypes: [
            MessagePacketType.CITADEL_USER_MESSAGE_MID_BOSS_SPAWNED,
            MessagePacketType.CITADEL_USER_MESSAGE_BOSS_KILLED,
            MessagePacketType.SVC_PACKET_ENTITIES
        ],
        entityClasses: [
            'CCitadelGameRulesProxy',
            'CCitadel_Destroyable_Building',
            'CNPC_BarrackBoss',
            'CNPC_Boss_Tier2',
            'CNPC_Boss_Tier3',
            'CNPC_MidBoss',
            'CNPC_TrooperBoss'
        ]
    }));

    const printer = new Printer(parser);

    parser.registerPostInterceptor(InterceptorStage.MESSAGE_PACKET, (demoPacket, messagePacket) => {
        const isBossMidSpawned = messagePacket.is(MessagePacketType.CITADEL_USER_MESSAGE_MID_BOSS_SPAWNED);
        const isBossKilled = messagePacket.is(MessagePacketType.CITADEL_USER_MESSAGE_BOSS_KILLED);

        if (!isBossMidSpawned && !isBossKilled) {
            return;
        }

        if (isBossMidSpawned) {
            console.log(`[ ${Formatter.formatTime(DeadlockGameClock.getSeconds(parser.getDemo()))} ]: Mid Boss Spawned`);
        } else {
            const entity = getEntity(parser.getDemo(), messagePacket.data.entityKilled);

            if (entity.getField('m_iTeamNum') === 4) {
                console.log(`[ ${Formatter.formatTime(DeadlockGameClock.getSeconds(parser.getDemo()))} ]: Mid Boss Killed`);
            }
        }
    });

    await parser.parse(reader);
    await parser.dispose();

    printer.printStats();
})();

/**
 * @param {Demo} demo
 * @param {number} entityHandle
 * @returns {Entity|null}
 */
function getEntity(demo, entityHandle) {
    const entity = demo.getEntityByHandle(entityHandle);

    if (entity === null) {
        throw new Error(`Unable to get entity with handle [ ${entityHandle} ]`);
    }

    return entity;
}
