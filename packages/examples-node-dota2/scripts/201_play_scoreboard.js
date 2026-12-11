import { Player, StringTableType } from '@deademx/dota2';

import DemoFile from '@deademx/examples-common/demos/DemoFile.js';
import DemoProvider from '@deademx/examples-common/demos/DemoProvider.js';
import Formatter from '@deademx/examples-common/output/Formatter.js';
import TablePrinter from '@deademx/examples-common/output/TablePrinter.js';

const HERO_NAME_PREFIX = 'npc_dota_hero_';

const TEAMS = { 2: 'Radiant', 3: 'Dire' };
const TEAM_DATA_CLASSES = { 2: 'CDOTA_DataRadiant', 3: 'CDOTA_DataDire' };

(async () => {
    const reader = await DemoProvider.resolve(DemoFile.DOTA2_REPLAY_9107450956);

    const player = new Player();

    await player.load(reader);
    await player.seekToTick(player.getLastTick());

    const demo = player.getDemo();

    const resource = demo.getEntitiesByClassName('CDOTA_PlayerResource')[0];
    const entityNames = demo.stringTableContainer.getByType(StringTableType.ENTITY_NAMES);

    const playerData = resource.getField('m_vecPlayerData');
    const playerTeamData = resource.getField('m_vecPlayerTeamData');

    const rows = [ ];

    for (let playerId = 0; playerId < playerData.length; playerId++) {
        const team = playerData[playerId].m_iPlayerTeam;

        if (TEAMS[team] === undefined) {
            continue;
        }

        const stats = playerTeamData[playerId];
        const data = demo.getEntitiesByClassName(TEAM_DATA_CLASSES[team])[0].getField('m_vecDataTeam')[stats.m_iTeamSlot];

        const hero = demo.getEntityByHandle(stats.m_hSelectedHero);
        const heroName = entityNames.getEntryById(hero.getField('m_pEntity.m_nameStringTableIndex')).key.slice(HERO_NAME_PREFIX.length);

        rows.push({ name: playerData[playerId].m_iszPlayerName, team, heroName, stats, data });
    }

    await player.dispose();

    rows.sort((a, b) => a.team - b.team || b.data.m_iNetWorth - a.data.m_iNetWorth);

    const table = new TablePrinter([ 'Player', 'Team', 'Hero', 'K', 'D', 'A', 'LH', 'DN', 'Net worth', 'Hero damage' ]);

    for (const row of rows) {
        table.addRow([
            row.name,
            TEAMS[row.team],
            row.heroName,
            row.stats.m_iKills,
            row.stats.m_iDeaths,
            row.stats.m_iAssists,
            row.data.m_iLastHitCount,
            row.data.m_iDenyCount,
            Formatter.formatNumber(row.data.m_iNetWorth),
            Formatter.formatNumber(row.data.m_flHeroDamage)
        ]);
    }

    console.log('\n=== Scoreboard ===');

    table.print();
})();
