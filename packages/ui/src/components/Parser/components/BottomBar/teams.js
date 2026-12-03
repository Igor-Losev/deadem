export const TEAMS = [ { name: 'Team 1', team: 2 }, { name: 'Team 2', team: 3 } ];

export function getTeamPlayers(tracks, team) {
  const players = new Map();

  for (const { key, name, slot, team: playerTeam } of tracks) {
    if (playerTeam === team) {
      players.set(key, { key, name, slot, team });
    }
  }

  return [ ...players.values() ].sort((left, right) => left.name.localeCompare(right.name));
}
