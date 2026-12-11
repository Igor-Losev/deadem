import { amber, blue, cyan, deepOrange, orange, purple } from '@mui/material/colors';

import { createStatColumn, NAME_COLUMN, SCORE_COLUMNS } from './columns';
import createCounters from './createCounters';
import followHandles from './followHandles';

const PLAYERS_CLASS = 'CDOTA_PlayerResource';
const PLAYER_PERSPECTIVE = 3;

const RADIANT_TEAM = 2;
const DIRE_TEAM = 3;
const TEAM_SIZE = 5;

const STAT_FIELDS = {
  assists: 'm_iAssists',
  bountyRunes: 'm_iBountyRunes',
  deaths: 'm_iDeaths',
  heroId: 'm_nSelectedHeroID',
  kills: 'm_iKills',
  level: 'm_iLevel',
  powerRunes: 'm_iPowerRunes',
  teamfightParticipation: 'm_flTeamFightParticipation',
  waterRunes: 'm_iWaterRunes'
};

const SUMMARY_COLUMNS = [
  NAME_COLUMN,
  createStatColumn('Team', 'team'),
  createStatColumn('Hero', 'heroId', amber[300]),
  createStatColumn('Lvl', 'level', blue[200]),
  ...SCORE_COLUMNS,
  createStatColumn('Teamfight', 'teamfightParticipation', deepOrange[300], (share) => `${Math.round(share * 100)}%`),
  createStatColumn('Bounty', 'bountyRunes', orange[200]),
  createStatColumn('Power', 'powerRunes', purple[200]),
  createStatColumn('Water', 'waterRunes', cyan[300])
];

/**
 * Elements are read one by one, because reading a whole array is slow.
 */
function getElementField(array, index, field) {
  return `${array}.${String(index).padStart(4, '0')}.${field}`;
}

const SLOTS = Array.from({ length: TEAM_SIZE * 2 }, (_, slot) => ({
  fields: Object.fromEntries(Object.entries(STAT_FIELDS).map(([ name, field ]) => [ name, getElementField('m_vecPlayerTeamData', slot, field) ])),
  heroField: getElementField('m_vecPlayerTeamData', slot, 'm_hSelectedHero'),
  slot,
  team: slot < TEAM_SIZE ? RADIANT_TEAM : DIRE_TEAM
}));

/**
 * The array of names has spectators too, but players of one team go in the same order as their slots.
 */
function readNames(entity) {
  const names = { [RADIANT_TEAM]: [ ], [DIRE_TEAM]: [ ] };
  const read = (index, field) => entity.getField(getElementField('m_vecPlayerData', index, field));

  for (let index = 0; read(index, 'm_bIsValid') !== undefined; index++) {
    if (read(index, 'm_bIsValid') && !read(index, 'm_bIsBroadcaster')) {
      names[read(index, 'm_iPlayerTeam')]?.push(read(index, 'm_iszPlayerName'));
    }
  }

  return names;
}

function readPlayers(demo, entity) {
  const names = readNames(entity);

  return SLOTS.filter(({ fields }) => entity.getField(fields.kills) !== undefined).map(({ fields, heroField, slot, team }) => {
    const player = { handle: followHandles(demo, entity, heroField)?.handle, key: slot, name: names[team].shift() ?? `Player ${slot + 1}`, slot, team };

    for (const [ name, field ] of Object.entries(fields)) {
      player[name] = entity.getField(field);
    }

    return player;
  });
}

function getCounters(demo) {
  return demo.getEntitiesByClassName(PLAYERS_CLASS)
    .flatMap((entity) => SLOTS.flatMap(({ fields, slot, team }) => createCounters(entity, fields, slot, team)));
}

export default {
  code: 'dota2',
  directory: 'dota',
  eventClasses: [ PLAYERS_CLASS ],
  exampleMessageType: 'DOTA_UM_ChatEvent',
  getCameraCommands: ({ DOTA_SPECTATOR_HERO_INDEX, DOTA_SPECTATOR_MODE }, slot) => [ DOTA_SPECTATOR_MODE.create(PLAYER_PERSPECTIVE), DOTA_SPECTATOR_HERO_INDEX.create(slot) ],
  getCounters,
  getPlayers: (demo) => demo.getEntitiesByClassName(PLAYERS_CLASS).flatMap((entity) => readPlayers(demo, entity)),
  hasUserCommands: false,
  hiddenEvents: [ ],
  name: 'Dota 2',
  summaryColumns: SUMMARY_COLUMNS
};
