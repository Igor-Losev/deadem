export default function getPlayerCounters(entity, { deaths, key, kills, team }) {
  return [
    { count: entity.getField(deaths) ?? 0, key, team, type: 'death' },
    { count: entity.getField(kills) ?? 0, key, team, type: 'kill' }
  ];
}
