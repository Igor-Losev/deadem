import getPlayerCounters from './getPlayerCounters';

const PLAYER_CLASS = 'CCSPlayerController';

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
  const player = { handle: entity.handle, key: entity.handle, weapon: resolveActiveWeapon(demo, entity) };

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
    const name = entity.getField('m_iszPlayerName');
    const team = entity.getField('m_iTeamNum');

    if (!name || (team !== TEAM_T && team !== TEAM_CT)) {
      continue;
    }

    players.push(readPlayer(demo, entity));
  }

  return players;
}

export default {
  eventClasses: [ PLAYER_CLASS ],
  getCounters: (demo) => getPlayerCounters(getPlayers(demo)),
  getPlayers
};
