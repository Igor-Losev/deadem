import resolvePlayerName from '../../games/resolvePlayerName';
import { DIFF_MAX_ROWS } from '../../player/player';
import { toPlainObject } from '../values';

/**
 * Keeps an event whole if it matches, otherwise only its matching changes.
 */
export function filterEvents(events, getIsMatch, getIsChangeMatch) {
  return events.flatMap((event) => {
    if (getIsMatch(event)) {
      return [ event ];
    }

    const changes = event.changes.filter(getIsChangeMatch);

    return changes.length > 0 ? [ { ...event, changes } ] : [ ];
  });
}

function flatten(value, path = '') {
  if (value === null || typeof value !== 'object' || ArrayBuffer.isView(value)) {
    return [ { name: path, next: value } ];
  }

  return Object.keys(value).flatMap((key) => flatten(value[key], path === '' ? key : `${path}.${key}`));
}

/**
 * Commands are decoded only when they are shown, because it is slow.
 */
export function decodeCommands(diff, demo) {
  const events = diff.events.map(({ commandEvent, number }) => {
    const { gap, userCommand } = commandEvent;
    const changes = commandEvent.getChanges();

    return {
      changes: flatten(toPlainObject(changes)),
      gap,
      name: resolvePlayerName(demo, userCommand) ?? '—',
      number,
      operation: changes === userCommand.state ? 'KEYFRAME' : 'DELTA',
      slot: userCommand.slot
    };
  });

  const unitCount = events.reduce((sum, { changes }) => sum + changes.length, 0);

  return { ...diff, events, overflow: diff.overflow || events.length + unitCount > DIFF_MAX_ROWS, unitCount };
}
