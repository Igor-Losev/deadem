/** @import { Demo, Entity } from '@deademx/engine' */

import { StringTableType } from '@deademx/engine';

const CONTROLLER_HANDLE_FIELDS = {
    CCSPlayerPawn: 'm_hOriginalController',
    CCitadelPlayerPawn: 'm_hOwnerEntity'
};

class PlayerNames {
    /**
     * @param {Demo} demo
     * @param {number} slot
     * @returns {string}
     */
    static getPlayerName(demo, slot) {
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

    /**
     * @param {Demo} demo
     * @param {Entity|null} pawn
     * @returns {string}
     */
    static getPlayerNameByPawn(demo, pawn) {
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
}

export default PlayerNames;
