import { DIFF_MAX_ROWS } from './config';

function createChanges(tick = -1, prevTick = -1) {
  return { counts: { }, eventCount: 0, events: [ ], fullSnapshot: false, overflow: false, prevTick, tick, unitCount: 0 };
}

/**
 * Returns whether the event has to be recorded. Too many events are only counted.
 */
function countEvent(changes, operation, unitCount) {
  if (changes.fullSnapshot) {
    return false;
  }

  changes.counts[operation] = (changes.counts[operation] ?? 0) + 1;
  changes.eventCount += 1;
  changes.unitCount += unitCount;

  if (!changes.overflow && changes.eventCount + changes.unitCount > DIFF_MAX_ROWS) {
    changes.events = [ ];
    changes.overflow = true;
  }

  return !changes.overflow;
}

function getFieldChanges({ batch, entity }, created) {
  const { serializer } = entity.class;
  const changes = [ ];

  for (let i = 0; i < batch.length; i++) {
    const id = batch.ids[i];

    changes.push({
      name: serializer.getNameForFieldPathId(id),
      next: batch.values[i],
      previous: created ? undefined : entity.getFieldById(id),
      type: serializer.getDefinitionForFieldPathId(id).toString()
    });
  }

  return changes;
}

function getEntryChanges({ entries, table }) {
  return entries.map((next) => ({ id: next.id, key: next.key, next, previous: table.getEntryById(next.id) }));
}

/**
 * Returns an object that always holds the changes of the latest tick.
 */
export default function recordDiff(player, runtimeLibrary, hasUserCommands) {
  const { DemoPacketType, EntityOperation, InterceptorStage } = runtimeLibrary;
  const diff = { entities: createChanges(), stringTables: createChanges(), userCommands: hasUserCommands ? createChanges() : null };
  const keys = Object.keys(diff).filter((key) => diff[key] !== null);

  player.registerPreInterceptor(InterceptorStage.DEMO_PACKET, ({ tick, type }) => {
    for (const key of keys) {
      if (tick !== diff[key].tick) {
        diff[key] = createChanges(tick, diff[key].tick);
      }

      if (type === DemoPacketType.DEM_FULL_PACKET) {
        diff[key].events = [ ];
        diff[key].fullSnapshot = true;
      }
    }
  });

  player.registerPreInterceptor(InterceptorStage.ENTITY_PACKET, (demoPacket, messagePacket, events) => {
    for (const event of events) {
      const { batch, entity, operation } = event;
      const created = operation === EntityOperation.CREATE;
      const hasFields = created || operation === EntityOperation.UPDATE;

      if (countEvent(diff.entities, operation.code, hasFields ? batch.length : 0)) {
        diff.entities.events.push({
          changes: hasFields ? getFieldChanges(event, created) : [ ],
          handle: entity.handle,
          index: entity.index,
          name: entity.class.name,
          operation: operation.code
        });
      }
    }
  });

  player.registerPreInterceptor(InterceptorStage.STRING_TABLE, (demoPacket, messagePacket, events) => {
    for (const event of events) {
      const { entries, operation, table } = event;

      if (entries.length > 0 && countEvent(diff.stringTables, operation.code, entries.length)) {
        diff.stringTables.events.push({ changes: getEntryChanges(event), name: table.type.code, operation: operation.code });
      }
    }
  });

  if (hasUserCommands) {
    player.registerPostInterceptor(InterceptorStage.USER_COMMAND, (demoPacket, messagePacket, events) => {
      for (const commandEvent of events) {
        if (countEvent(diff.userCommands, 'COMMAND', 0)) {
          diff.userCommands.events.push({ commandEvent, number: commandEvent.userCommand.number });
        }
      }
    });
  }

  return diff;
}
