export default function getPlayerCounters(players) {
  return players.flatMap(({ deaths = 0, key, kills = 0, name = '', team }) => [
    { count: deaths, key, name, team, type: 'death' },
    { count: kills, key, name, team, type: 'kill' }
  ]);
}
