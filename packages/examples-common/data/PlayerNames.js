/** @import { Demo } from '@deademx/engine' */

import { StringTableType } from '@deademx/engine';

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
}

export default PlayerNames;
