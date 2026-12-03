import { amber, blueGrey, cyan, deepOrange, green, orange, red } from '@mui/material/colors';

export const DEADLOCK_PLAYER_CLASS = 'CCitadelPlayerController';

const PLAYER_FIELDS = {
  m_iDeaths: 'm_PlayerDataGlobal.m_iDeaths',
  m_iGoldNetWorth: 'm_PlayerDataGlobal.m_iGoldNetWorth',
  m_iHeroDamage: 'm_PlayerDataGlobal.m_iHeroDamage',
  m_iHeroHealing: 'm_PlayerDataGlobal.m_iHeroHealing',
  m_iObjectiveDamage: 'm_PlayerDataGlobal.m_iObjectiveDamage',
  m_iPlayerAssists: 'm_PlayerDataGlobal.m_iPlayerAssists',
  m_iPlayerKills: 'm_PlayerDataGlobal.m_iPlayerKills',
  m_iTeamNum: 'm_iTeamNum',
  m_iszPlayerName: 'm_iszPlayerName'
};

export const DEADLOCK_COLUMNS = [
  { header: 'Player', value: (player) => player.m_iszPlayerName ?? '', selector: (player) => player.m_iszPlayerName },
  { header: 'Team', value: (player) => player.m_iTeamNum ?? 0, selector: (player) => player.m_iTeamNum, align: 'right' },
  { header: 'Net Worth', value: (player) => player.m_iGoldNetWorth ?? 0, selector: (player) => (player.m_iGoldNetWorth ?? 0).toLocaleString(), align: 'right', color: amber[300] },
  { header: 'K', value: (player) => player.m_iPlayerKills ?? 0, selector: (player) => player.m_iPlayerKills, align: 'right', color: green[400] },
  { header: 'D', value: (player) => player.m_iDeaths ?? 0, selector: (player) => player.m_iDeaths, align: 'right', color: red[400] },
  { header: 'A', value: (player) => player.m_iPlayerAssists ?? 0, selector: (player) => player.m_iPlayerAssists, align: 'right', color: blueGrey[300] },
  { header: 'Damage', value: (player) => player.m_iHeroDamage ?? 0, selector: (player) => (player.m_iHeroDamage ?? 0).toLocaleString(), align: 'right', color: deepOrange[300] },
  { header: 'Obj Damage', value: (player) => player.m_iObjectiveDamage ?? 0, selector: (player) => (player.m_iObjectiveDamage ?? 0).toLocaleString(), align: 'right', color: orange.A200 },
  { header: 'Healing', value: (player) => player.m_iHeroHealing ?? 0, selector: (player) => (player.m_iHeroHealing ?? 0).toLocaleString(), align: 'right', color: cyan[300] }
];

function readPlayer(entity) {
  const player = { handle: entity.handle };

  for (const [ key, name ] of Object.entries(PLAYER_FIELDS)) {
    player[key] = entity.getField(name);
  }

  return player;
}

export function getDeadlockPlayers(demo) {
  if (!demo) {
    return [];
  }

  const players = [];

  for (const entity of demo.getEntitiesByClassNameIterator(DEADLOCK_PLAYER_CLASS)) {
    players.push(readPlayer(entity));
  }

  return players;
}

export function getDeadlockTeam(player) {
  return player?.m_iTeamNum ?? null;
}

export function getDeadlockPlayerKey(player) {
  return player.handle;
}

export function getDeadlockKills(player) {
  return player.m_iPlayerKills ?? 0;
}
