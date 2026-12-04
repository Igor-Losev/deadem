import createCounters from './createCounters';

/**
 * Deadlock and CS2 have an entity for every player, the controller. Dota 2 keeps all players in one entity.
 */
export function readPlayer(controller, fields) {
  const player = { handle: controller.handle, key: controller.handle, slot: controller.index };

  for (const [ name, field ] of Object.entries(fields)) {
    player[name] = controller.getField(field);
  }

  return player;
}

export function readCounters(controller, fields) {
  return createCounters(controller, fields, controller.handle, controller.getField(fields.team));
}
