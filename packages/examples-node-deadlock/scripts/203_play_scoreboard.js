import { Player } from '@deademx/deadlock';

import DemoFile from '@deademx/examples-common/data/DemoFile.js';

import DemoProvider from '@deademx/examples-common/data/DemoProvider.js';
import TablePrinter from '@deademx/examples-common/data/TablePrinter.js';

const TEAM_SPECTATOR = 1;

(async () => {
    const reader = await DemoProvider.resolve(DemoFile.DEADLOCK_REPLAY_112633589);

    const player = new Player();

    await player.load(reader);
    await player.seekToTick(player.getLastTick());

    const demo = player.getDemo();
    const entities = demo.getEntitiesByClassName('CCitadelPlayerController');

    const scoreboard = entities
        .filter(entity => entity.getField('m_iTeamNum') !== TEAM_SPECTATOR)
        .map((entity) => {
            return {
                name: /** @type {string} */ (entity.getField('m_iszPlayerName')),
                team: /** @type {number} */ (entity.getField('m_iTeamNum')),
                heroDamage: /** @type {number} */ (entity.getField('m_PlayerDataGlobal.m_iHeroDamage') || 0)
            };
        });

    scoreboard.sort((a, b) => a.team - b.team || b.heroDamage - a.heroDamage);

    await player.dispose();

    const table = new TablePrinter([ 'Player', 'Team', 'Hero damage' ]);

    for (const entry of scoreboard) {
        table.addRow([ entry.name, entry.team, entry.heroDamage ]);
    }

    console.log('\n=== Scoreboard ===');

    table.print();
})();
