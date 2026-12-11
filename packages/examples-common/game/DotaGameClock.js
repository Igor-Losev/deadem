/** @import { Demo } from '@deademx/engine' */

const GAME_RULES_CLASS_NAME = 'CDOTAGamerulesProxy';
const GAME_STATE_PRE_GAME = 4;

class DotaGameClock {
    /**
     * Seconds from the horn, negative before it; `null` before the pre-game.
     *
     * @param {Demo} demo
     * @returns {number|null}
     */
    static getSeconds(demo) {
        const gameRules = demo.getEntitiesByClassName(GAME_RULES_CLASS_NAME)[0];

        if (gameRules === undefined || demo.server === null || demo.serverTick === null) {
            return null;
        }

        const hornTime = gameRules.getField('m_pGameRules.m_nGameState') === GAME_STATE_PRE_GAME
            ? gameRules.getField('m_pGameRules.m_flStateTransitionTime')
            : gameRules.getField('m_pGameRules.m_flGameStartTime');

        if (hornTime === 0) {
            return null;
        }

        const endTime = gameRules.getField('m_pGameRules.m_flGameEndTime');

        if (endTime > 0) {
            return endTime - hornTime;
        }

        const tick = gameRules.getField('m_pGameRules.m_bGamePaused') ? gameRules.getField('m_pGameRules.m_nPauseStartTick') : demo.serverTick;

        return (tick - gameRules.getField('m_pGameRules.m_nTotalPausedTicks')) * demo.server.tickInterval - hornTime;
    }
}

export default DotaGameClock;
