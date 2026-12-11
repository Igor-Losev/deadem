/** @import { Demo } from '@deademx/engine' */

const GAME_RULES_CLASS_NAME = 'CCitadelGameRulesProxy';
const GAME_STATE_IN_PROGRESS = 7;

class DeadlockGameClock {
    /**
     * @public
     * @static
     * @param {Demo} demo
     * @returns {number}
     */
    static getSeconds(demo) {
        const gameRules = demo.getEntitiesByClassName(GAME_RULES_CLASS_NAME)[0];

        if (gameRules === undefined || demo.server === null || demo.serverTick === null) {
            return 0;
        }

        const clockAtUpdate = /** @type {number} */ (gameRules.getField('m_pGameRules.m_flMatchClockAtLastUpdate'));

        if (gameRules.getField('m_pGameRules.m_bGamePaused') || gameRules.getField('m_pGameRules.m_eGameState') !== GAME_STATE_IN_PROGRESS) {
            return Math.max(clockAtUpdate, 0);
        }

        const ticksSinceUpdate = Math.max(demo.serverTick - /** @type {number} */ (gameRules.getField('m_pGameRules.m_nMatchClockUpdateTick')), 0);

        return Math.max(clockAtUpdate + ticksSinceUpdate * demo.server.tickInterval, 0);
    }
}

export default DeadlockGameClock;
