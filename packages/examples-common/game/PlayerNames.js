/** @import { Demo, Entity } from '@deademx/engine' */

import { StringTableType } from '@deademx/engine';

const CONTROLLER_HANDLE_FIELDS = {
    CCSPlayerPawn: 'm_hOriginalController',
    CCitadelPlayerPawn: 'm_hOwnerEntity'
};

const PLAYER_RESOURCE_CLASS_NAME = 'CDOTA_PlayerResource';

class PlayerNames {
    /**
     * @param {Demo} demo
     * @param {Entity|null} pawn
     * @returns {string}
     */
    static getByPawn(demo, pawn) {
        if (pawn === null) {
            return 'unknown';
        }

        const field = CONTROLLER_HANDLE_FIELDS[pawn.class.name];

        if (field === undefined) {
            return pawn.class.name;
        }

        const controller = demo.getEntityByHandle(pawn.getField(field));

        if (controller === null) {
            return `entity ${pawn.index}`;
        }

        return controller.getField('m_iszPlayerName');
    }

    /**
     * @param {Demo} demo
     * @param {number} playerId
     * @returns {string}
     */
    static getByPlayerId(demo, playerId) {
        if (playerId < 0) {
            return 'unknown';
        }

        const fallback = `player ${playerId}`;

        const resource = demo.getEntitiesByClassName(PLAYER_RESOURCE_CLASS_NAME)[0];

        if (resource === undefined) {
            return fallback;
        }

        return resource.getField(`m_vecPlayerData.${String(playerId).padStart(4, '0')}.m_iszPlayerName`) ?? fallback;
    }

    /**
     * @param {Demo} demo
     * @param {number} slot
     * @returns {string}
     */
    static getBySlot(demo, slot) {
        const fallback = `slot ${slot}`;

        const table = demo.stringTableContainer.getByType(StringTableType.USER_INFO);

        if (table === null) {
            return fallback;
        }

        const entry = table.getEntryById(slot);

        if (entry === null) {
            return fallback;
        }

        const info = entry.value;

        if (info === null) {
            return fallback;
        }

        return info.name;
    }
}

export default PlayerNames;
