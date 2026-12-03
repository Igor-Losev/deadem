import getPlayerCounters from './getPlayerCounters';

const PLAYER_CLASS = 'CCSPlayerController';
const RULES_CLASS = 'CCSGameRulesProxy';

const TEAM_T = 2;
const TEAM_CT = 3;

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

function resolveActiveWeapon(demo, controller) {
  const pawnHandle = controller.getField('m_hPlayerPawn');

  if (!Number.isInteger(pawnHandle)) {
    return null;
  }

  const pawn = demo.getEntityByHandle(pawnHandle);

  if (pawn === null) {
    return null;
  }

  const weaponHandle = pawn.getField('m_pWeaponServices.m_hActiveWeapon');

  if (!Number.isInteger(weaponHandle)) {
    return null;
  }

  const weapon = demo.getEntityByHandle(weaponHandle);

  if (weapon === null) {
    return null;
  }

  return weapon.class.name.replace(/^CWeapon/, '').replace(/^C/, '');
}

function readPlayer(demo, entity) {
  const player = { handle: entity.handle, key: entity.handle, slot: entity.index, weapon: resolveActiveWeapon(demo, entity) };

  for (const [ key, field ] of Object.entries(PLAYER_FIELDS)) {
    player[key] = entity.getField(field);
  }

  return player;
}

function getIsPlaying(entity) {
  const team = entity.getField(PLAYER_FIELDS.team);

  return (team === TEAM_T || team === TEAM_CT) && Boolean(entity.getField(PLAYER_FIELDS.name));
}

function getPlayers(demo) {
  if (!demo) {
    return [];
  }

  const players = [];

  for (const entity of demo.getEntitiesByClassNameIterator(PLAYER_CLASS)) {
    if (getIsPlaying(entity)) {
      players.push(readPlayer(demo, entity));
    }
  }

  return players;
}

/**
 * The next round starts when the score changes.
 */
function getRoundCounter(rules) {
  const ended = rules.getField('m_pGameRules.m_totalRoundsPlayed');
  const live = rules.getField('m_pGameRules.m_bHasMatchStarted') && !rules.getField('m_pGameRules.m_bWarmupPeriod');

  return { count: ended + (live ? 1 : 0), ended, key: RULES_CLASS, type: 'round' };
}

function getCounters(demo) {
  const players = [ ...demo.getEntitiesByClassNameIterator(PLAYER_CLASS) ].filter(getIsPlaying);
  const rules = [ ...demo.getEntitiesByClassNameIterator(RULES_CLASS) ];

  return players.flatMap((entity) => getPlayerCounters(entity, {
    deaths: PLAYER_FIELDS.deaths,
    key: entity.handle,
    kills: PLAYER_FIELDS.kills,
    team: entity.getField(PLAYER_FIELDS.team)
  })).concat(rules.map(getRoundCounter));
}

export default {
  eventClasses: [ PLAYER_CLASS, RULES_CLASS ],
  getCameraCommands: ({ SPEC_PLAYER }, slot) => [ SPEC_PLAYER.create(slot) ],
  getCounters,
  getPlayers,
  hiddenEvents: [ 'kill', 'death' ]
};
