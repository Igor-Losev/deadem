import { CS2_COLUMNS, CS2_PLAYER_CLASS, getCs2Kills, getCs2PlayerKey, getCs2Players, getCs2Team } from './cs2Players';
import { DEADLOCK_COLUMNS, DEADLOCK_PLAYER_CLASS, getDeadlockKills, getDeadlockPlayerKey, getDeadlockPlayers, getDeadlockTeam } from './deadlockPlayers';
import { DOTA_COLUMNS, DOTA_PLAYER_CLASS, getDotaKills, getDotaPlayerKey, getDotaPlayers, getDotaTeam } from './dotaPlayers';

const CS2_ADAPTER = {
  columns: CS2_COLUMNS,
  getKey: getCs2PlayerKey,
  getKills: getCs2Kills,
  getPlayers: getCs2Players,
  getTeam: getCs2Team,
  playerClass: CS2_PLAYER_CLASS
};

const DEADLOCK_ADAPTER = {
  columns: DEADLOCK_COLUMNS,
  getKey: getDeadlockPlayerKey,
  getKills: getDeadlockKills,
  getPlayers: getDeadlockPlayers,
  getTeam: getDeadlockTeam,
  playerClass: DEADLOCK_PLAYER_CLASS
};

const DOTA_ADAPTER = {
  columns: DOTA_COLUMNS,
  getKey: getDotaPlayerKey,
  getKills: getDotaKills,
  getPlayers: getDotaPlayers,
  getTeam: getDotaTeam,
  playerClass: DOTA_PLAYER_CLASS
};

export default function getGameAdapter(library) {
  switch (library?.gameCode) {
    case 'dota2': return DOTA_ADAPTER;
    case 'cs2': return CS2_ADAPTER;
    default: return DEADLOCK_ADAPTER;
  }
}
