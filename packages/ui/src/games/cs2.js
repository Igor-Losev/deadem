import { amber, deepOrange, orange, purple } from '@mui/material/colors';

import { createStatColumn, NAME_COLUMN, SCORE_COLUMNS } from './columns';
import { readCounters, readPlayer } from './controllers';
import followHandles from './followHandles';

const CONTROLLER_CLASS = 'CCSPlayerController';
const RULES_CLASS = 'CCSGameRulesProxy';
const TEAM_CLASS = 'CCSTeam';

const PLAYER_FIELDS = {
  assists: 'm_pActionTrackingServices.m_matchStats.m_iAssists',
  damage: 'm_pActionTrackingServices.m_matchStats.m_iDamage',
  deaths: 'm_pActionTrackingServices.m_matchStats.m_iDeaths',
  headshotKills: 'm_pActionTrackingServices.m_matchStats.m_iHeadShotKills',
  kills: 'm_pActionTrackingServices.m_matchStats.m_iKills',
  mvps: 'm_iMVPs',
  name: 'm_iszPlayerName',
  team: 'm_iTeamNum',
  utilityDamage: 'm_pActionTrackingServices.m_matchStats.m_iUtilityDamage'
};

const TEAM_NAMES = { 2: 'T', 3: 'CT' };

const SUMMARY_COLUMNS = [
  NAME_COLUMN,
  createStatColumn('Team', 'team', undefined, (team) => TEAM_NAMES[team]),
  { align: 'right', getValue: ({ weapon }) => weapon ?? '', header: 'Weapon', render: ({ weapon }) => weapon ?? '—', sx: { width: 110 } },
  ...SCORE_COLUMNS,
  createStatColumn('HS', 'headshotKills', amber[300]),
  createStatColumn('Damage', 'damage', deepOrange[300]),
  createStatColumn('Utility Dmg', 'utilityDamage', orange.A200),
  createStatColumn('MVPs', 'mvps', purple[200])
];

/**
 * Spectators and coaches have controllers too.
 */
function getControllers(demo) {
  return demo.getEntitiesByClassName(CONTROLLER_CLASS)
    .filter((controller) => controller.getField(PLAYER_FIELDS.team) in TEAM_NAMES && controller.getField(PLAYER_FIELDS.name));
}

function getWeapon(demo, controller) {
  const weapon = followHandles(demo, controller, 'm_hPlayerPawn', 'm_pWeaponServices.m_hActiveWeapon');

  return weapon?.class.name.replace(/^C(Weapon)?/, '');
}

/**
 * The next round starts when the score changes.
 */
function readRoundCounter(rules) {
  const ended = rules.getField('m_pGameRules.m_totalRoundsPlayed');
  const live = rules.getField('m_pGameRules.m_bHasMatchStarted') && !rules.getField('m_pGameRules.m_bWarmupPeriod');

  return { count: ended + (live ? 1 : 0), ended, key: RULES_CLASS, type: 'round' };
}

function getCounters(demo) {
  return [
    ...getControllers(demo).flatMap((controller) => readCounters(controller, PLAYER_FIELDS)),
    ...demo.getEntitiesByClassName(RULES_CLASS).map(readRoundCounter)
  ];
}

function getPlayers(demo) {
  return getControllers(demo).map((controller) => ({ ...readPlayer(controller, PLAYER_FIELDS), weapon: getWeapon(demo, controller) }));
}

function getScore(demo) {
  return demo.getEntitiesByClassName(TEAM_CLASS)
    .filter((entity) => entity.getField('m_iTeamNum') in TEAM_NAMES)
    .map((entity) => {
      const team = entity.getField('m_iTeamNum');

      return { name: entity.getField('m_szClanTeamname') || TEAM_NAMES[team], score: entity.getField('m_iScore') ?? 0, team };
    })
    .sort((left, right) => left.team - right.team);
}

export default {
  code: 'cs2',
  directory: 'csgo',
  eventClasses: [ CONTROLLER_CLASS, RULES_CLASS ],
  exampleMessageType: 'CS_UM_Damage',
  getCameraCommands: ({ SPEC_PLAYER }, slot) => [ SPEC_PLAYER.create(slot) ],
  getCounters,
  getPlayers,
  getScore,
  hasUserCommands: true,
  hiddenEvents: [ 'kill', 'death' ],
  name: 'Counter-Strike 2',
  summaryColumns: SUMMARY_COLUMNS
};
