import { amber, cyan, deepOrange, orange } from '@mui/material/colors';

import { createStatColumn, NAME_COLUMN, SCORE_COLUMNS } from './columns';
import { readCounters, readPlayer } from './controllers';

const CONTROLLER_CLASS = 'CCitadelPlayerController';

const PLAYER_FIELDS = {
  assists: 'm_PlayerDataGlobal.m_iPlayerAssists',
  deaths: 'm_PlayerDataGlobal.m_iDeaths',
  healing: 'm_PlayerDataGlobal.m_iHeroHealing',
  heroDamage: 'm_PlayerDataGlobal.m_iHeroDamage',
  kills: 'm_PlayerDataGlobal.m_iPlayerKills',
  name: 'm_iszPlayerName',
  netWorth: 'm_PlayerDataGlobal.m_iGoldNetWorth',
  objectiveDamage: 'm_PlayerDataGlobal.m_iObjectiveDamage',
  team: 'm_iTeamNum'
};

const SUMMARY_COLUMNS = [
  NAME_COLUMN,
  createStatColumn('Team', 'team'),
  createStatColumn('Net Worth', 'netWorth', amber[300]),
  ...SCORE_COLUMNS,
  createStatColumn('Damage', 'heroDamage', deepOrange[300]),
  createStatColumn('Obj Damage', 'objectiveDamage', orange.A200),
  createStatColumn('Healing', 'healing', cyan[300])
];

export default {
  code: 'deadlock',
  directory: 'citadel',
  eventClasses: [ CONTROLLER_CLASS ],
  exampleMessageType: 'k_EUserMsg_Damage',
  getCameraCommands: ({ SPEC_PLAYER }, slot) => [ SPEC_PLAYER.create(slot) ],
  getCounters: (demo) => demo.getEntitiesByClassName(CONTROLLER_CLASS).flatMap((controller) => readCounters(controller, PLAYER_FIELDS)),
  getPlayers: (demo) => demo.getEntitiesByClassName(CONTROLLER_CLASS).map((controller) => readPlayer(controller, PLAYER_FIELDS)),
  hasUserCommands: true,
  hiddenEvents: [ ],
  name: 'Deadlock',
  summaryColumns: SUMMARY_COLUMNS
};
