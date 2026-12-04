import getPlayerCounters from './getPlayerCounters';

const PLAYER_CLASS = 'CCitadelPlayerController';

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

function readPlayer(entity) {
  const player = { handle: entity.handle, key: entity.handle, slot: entity.index };

  for (const [ key, field ] of Object.entries(PLAYER_FIELDS)) {
    player[key] = entity.getField(field);
  }

  return player;
}

function getPlayers(demo) {
  if (!demo) {
    return [];
  }

  const players = [];

  for (const entity of demo.getEntitiesByClassNameIterator(PLAYER_CLASS)) {
    players.push(readPlayer(entity));
  }

  return players;
}

function getCounters(demo) {
  return [ ...demo.getEntitiesByClassNameIterator(PLAYER_CLASS) ].flatMap((entity) => getPlayerCounters(entity, {
    deaths: PLAYER_FIELDS.deaths,
    key: entity.handle,
    kills: PLAYER_FIELDS.kills,
    team: entity.getField(PLAYER_FIELDS.team)
  }));
}

export default {
  eventClasses: [ PLAYER_CLASS ],
  getCameraCommands: ({ SPEC_PLAYER }, slot) => [ SPEC_PLAYER.create(slot) ],
  getCounters,
  getPlayers,
  hiddenEvents: [ ]
};
