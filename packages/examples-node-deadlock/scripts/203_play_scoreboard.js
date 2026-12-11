import { Player } from '@deademx/deadlock';

import DemoFile from '@deademx/examples-common/demos/DemoFile.js';
import DemoProvider from '@deademx/examples-common/demos/DemoProvider.js';
import Formatter from '@deademx/examples-common/output/Formatter.js';
import TablePrinter from '@deademx/examples-common/output/TablePrinter.js';

const TEAMS = { 2: 'Amber', 3: 'Sapphire' };

(async () => {
    const reader = await DemoProvider.resolve(DemoFile.DEADLOCK_REPLAY_147726071);

    const player = new Player();

    await player.load(reader);
    await player.seekToTick(player.getLastTick());

    const controllers = player.getDemo().getEntitiesByClassName('CCitadelPlayerController')
        .filter(controller => TEAMS[controller.getField('m_iTeamNum')] !== undefined)
        .sort((a, b) => a.getField('m_iTeamNum') - b.getField('m_iTeamNum') || b.getField('m_PlayerDataGlobal.m_iGoldNetWorth') - a.getField('m_PlayerDataGlobal.m_iGoldNetWorth'));

    const table = new TablePrinter([ 'Player', 'Team', 'K', 'D', 'A', 'Souls', 'Hero damage', 'Objective damage' ]);

    for (const controller of controllers) {
        table.addRow([
            controller.getField('m_iszPlayerName'),
            TEAMS[controller.getField('m_iTeamNum')],
            controller.getField('m_PlayerDataGlobal.m_iPlayerKills'),
            controller.getField('m_PlayerDataGlobal.m_iDeaths'),
            controller.getField('m_PlayerDataGlobal.m_iPlayerAssists'),
            Formatter.formatNumber(controller.getField('m_PlayerDataGlobal.m_iGoldNetWorth')),
            Formatter.formatNumber(controller.getField('m_PlayerDataGlobal.m_iHeroDamage')),
            Formatter.formatNumber(controller.getField('m_PlayerDataGlobal.m_iObjectiveDamage'))
        ]);
    }

    await player.dispose();

    console.log('\n=== Scoreboard ===');

    table.print();
})();
