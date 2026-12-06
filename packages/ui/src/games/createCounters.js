/**
 * The timeline shows an event every time one of these counters grows.
 */
export default function createCounters(entity, { deaths, kills }, key, team) {
  return [
    { count: entity.getField(deaths) ?? 0, key, team, type: 'death' },
    { count: entity.getField(kills) ?? 0, key, team, type: 'kill' }
  ];
}
