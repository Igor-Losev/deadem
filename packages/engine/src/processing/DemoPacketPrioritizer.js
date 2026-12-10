/** @import DemoPacket from '../data/DemoPacket.js' */
/** @import { DemoPacketHeavyData } from '../data/DemoPacket.js' */

/** @import PerformanceTracker from '../diagnostics/trackers/PerformanceTracker.js' */

import Assert from '../core/Assert.js';

import MessagePacketType from '../data/enums/MessagePacketType.js';
import PerformanceTrackerCategory from '../data/enums/PerformanceTrackerCategory.js';

import ParserDiagnostics from '../diagnostics/ParserDiagnostics.js';

/**
 * Handles prioritization of internal messages for
 * packets of the following types:
 *
 * - {@link DemoPacketType.DEM_PACKET}
 * - {@link DemoPacketType.DEM_SIGNON_PACKET}
 * - {@link DemoPacketType.DEM_FULL_PACKET}
 *
 * All other packet types are left unchanged.
 */
class DemoPacketPrioritizer {
    /** @private @type {PerformanceTracker} */
    _performanceTracker;

    /**
     * @public
     * @constructor
     * @param {ParserDiagnostics} diagnostics
     */
    constructor(diagnostics) {
        Assert.isTrue(diagnostics instanceof ParserDiagnostics, 'Invalid diagnostics: expected an instance of ParserDiagnostics');

        this._performanceTracker = diagnostics.performance;
    }

    /**
     * @public
     * @param {DemoPacket} demoPacket
     */
    prioritize(demoPacket) {
        if (!demoPacket.type.heavy) {
            return;
        }

        this._performanceTracker.start(PerformanceTrackerCategory.DEMO_PACKET_PRIORITIZER);

        const messagePackets = /** @type {DemoPacketHeavyData} */ (demoPacket.data).messagePackets;

        messagePackets.sort((/** @type {*} */ a, /** @type {*} */ b) => {
            const priorityA = getPacketPriority(a.type);
            const priorityB = getPacketPriority(b.type);

            return priorityB - priorityA;
        });

        moveUserCommandsBeforeEntities(messagePackets);

        this._performanceTracker.end(PerformanceTrackerCategory.DEMO_PACKET_PRIORITIZER);
    }
}

/**
 * @param {MessagePacketType} type
 * @returns {number}
 */
function getPacketPriority(type) {
    switch (type) {
        case MessagePacketType.NET_TICK:
            return 100;
        case MessagePacketType.SVC_SERVER_INFO:
        case MessagePacketType.SVC_CREATE_STRING_TABLE:
        case MessagePacketType.SVC_UPDATE_STRING_TABLE:
        case MessagePacketType.SVC_CLEAR_ALL_STRING_TABLES:
        case MessagePacketType.NET_SPAWN_GROUP_LOAD:
        case MessagePacketType.GE_SOURCE1_LEGACY_GAME_EVENT_LIST:
            return 10;
        default:
            return 0;
    }
}

/**
 * Full packets record user commands after the entity snapshot.
 * Without the move, entity updates would miss them after a seek.
 *
 * @param {DemoPacketHeavyData['messagePackets']} messagePackets
 */
function moveUserCommandsBeforeEntities(messagePackets) {
    let entitiesIndex = -1;

    for (let i = 0; i < messagePackets.length; i++) {
        const type = messagePackets[i].type;

        if (entitiesIndex === -1) {
            if (type === MessagePacketType.SVC_PACKET_ENTITIES) {
                entitiesIndex = i;
            }

            continue;
        }

        if (type === MessagePacketType.SVC_USER_COMMANDS || type === MessagePacketType.SVC_USER_COMMAND_KEYFRAME) {
            const [ userCommands ] = messagePackets.splice(i, 1);

            messagePackets.splice(entitiesIndex, 0, userCommands);

            entitiesIndex++;
        }
    }
}

export default DemoPacketPrioritizer;
