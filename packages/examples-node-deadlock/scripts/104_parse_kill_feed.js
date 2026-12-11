/** @import { Demo, Entity } from '@deademx/deadlock' */

import { InterceptorStage, MessagePacketType, Parser, ParserConfiguration, Printer } from '@deademx/deadlock';

import DemoFile from '@deademx/examples-common/data/DemoFile.js';
import DeadlockGameClock from '@deademx/examples-common/data/DeadlockGameClock.js';

import DemoProvider from '@deademx/examples-common/data/DemoProvider.js';
import Formatter from '@deademx/examples-common/data/Formatter.js';

(async () => {
    const reader = await DemoProvider.resolve(DemoFile.DEADLOCK_REPLAY_112633589);

    const parser = new Parser(new ParserConfiguration({
        messagePacketTypes: [ MessagePacketType.CITADEL_USER_MESSAGE_HERO_KILLED, MessagePacketType.SVC_PACKET_ENTITIES ],
        entityClasses: [ 'CCitadelGameRulesProxy', 'CCitadelPlayerController', 'CCitadelPlayerPawn' ]
    }));
    const printer = new Printer(parser);

    parser.registerPostInterceptor(InterceptorStage.MESSAGE_PACKET, (demoPacket, messagePacket) => {
        if (!messagePacket.is(MessagePacketType.CITADEL_USER_MESSAGE_HERO_KILLED)) {
            return;
        }

        const demo = parser.getDemo();

        const entityAttacker = demo.getEntity(messagePacket.data.entindexAttacker);
        const entityScorer = demo.getEntity(messagePacket.data.entindexScorer);
        const entityVictim = demo.getEntity(messagePacket.data.entindexVictim);

        if (entityAttacker === null && entityScorer === null) {
            console.warn('Unhandled case: entityAttacker is null and entityScorer is null. Skipping');

            return;
        }

        if (entityVictim === null) {
            console.warn('Unhandled case: entityVictim is null. Skipping');

            return;
        }

        const entityKiller = entityScorer || entityAttacker;

        console.log(`${Formatter.formatTime(DeadlockGameClock.getSeconds(demo))}: ${getEntityLog(demo, entityKiller)} -> ${getEntityLog(demo, entityVictim)}`);

        messagePacket.data.entindexAssisters.forEach((assistIndex) => {
            const entity = demo.getEntity(assistIndex);

            console.log(`└──── Assist ${getEntityLog(demo, entity)}`);
        });
    });

    await parser.parse(reader);
    await parser.dispose();

    printer.printStats();
})();

/**
 * @param {Demo} demo
 * @param {Entity} entity
 * @returns {Entity|null}
 */
function getEntityOwner(demo, entity) {
    const ownerEntityHandle = /** @type {number} */ (entity.getField('m_hOwnerEntity'));
    const ownerEntity = demo.getEntityByHandle(ownerEntityHandle);

    if (ownerEntity === null) {
        throw new Error(`Unable to get owner entity by handle [ ${ownerEntityHandle} ]`);
    }

    return ownerEntity;
}

/**
 * @param {Demo} demo
 * @param {Entity} entity
 * @returns {string}
 */
function getEntityLog(demo, entity) {
    let log;

    switch (entity.class.name) {
        case 'CCitadelPlayerPawn': {
            const ownerEntity = getEntityOwner(demo, entity);

            const team = ownerEntity.getField('m_iTeamNum');
            const name = ownerEntity.getField('m_iszPlayerName');

            log = `[ Team ${team} ] ${name}`;

            break;
        }
        default: {
            log = `[ Team ${entity.getField('m_iTeamNum')} ] [ ${entity.class.name} ]`;

            break;
        }
    }

    return log;
}
