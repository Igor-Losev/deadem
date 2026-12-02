import { DIFF_MAX_ROWS } from '../config';

export function createDiffBuffer() {
  return { counts: { }, eventCount: 0, events: [ ], fullSnapshot: false, overflow: false, prevTick: -1, rowCount: 0, tick: -1, unitCount: 0 };
}

function startDiffTick(buffer, tick) {
  buffer.prevTick = buffer.tick;
  buffer.tick = tick;
  buffer.counts = { };
  buffer.eventCount = 0;
  buffer.events = [ ];
  buffer.fullSnapshot = false;
  buffer.overflow = false;
  buffer.rowCount = 0;
  buffer.unitCount = 0;
}

function countDiffEvent(buffer, operation, unitCount, rowUnitCount) {
  buffer.counts[operation] = (buffer.counts[operation] ?? 0) + 1;
  buffer.eventCount += 1;
  buffer.unitCount += unitCount;
  buffer.rowCount += 1 + rowUnitCount;

  if (!buffer.overflow && buffer.rowCount > DIFF_MAX_ROWS) {
    buffer.overflow = true;
    buffer.events = [ ];
  }
}
export function registerDiffInterceptors(player, runtimeLibrary, hasUserCommands, entityDiffRef, stringTableDiffRef, userCommandDiffRef) {
  const { DemoPacketType, EntityOperation, InterceptorStage, StringTableOperation } = runtimeLibrary;
  const unregisters = [ ];

  const registerPre = (stage, interceptor) => {
    player.registerPreInterceptor(stage, interceptor);
    unregisters.push(() => player.unregisterPreInterceptor(stage, interceptor));
  };

  const registerPost = (stage, interceptor) => {
    player.registerPostInterceptor(stage, interceptor);
    unregisters.push(() => player.unregisterPostInterceptor(stage, interceptor));
  };

  registerPre(InterceptorStage.ENTITY_PACKET, (demoPacket, messagePacket, events) => {
    const buffer = entityDiffRef.current;

    if (demoPacket.tick !== buffer.tick) {
      startDiffTick(buffer, demoPacket.tick);
    }

    if (demoPacket.type === DemoPacketType.DEM_FULL_PACKET) {
      buffer.fullSnapshot = true;
      buffer.events = [ ];

      return;
    }

    for (let i = 0; i < events.length; i++) {
      const mutationEvent = events[i];
      const entity = mutationEvent.entity;
      const operation = mutationEvent.operation;
      const hasFields = operation === EntityOperation.UPDATE || operation === EntityOperation.CREATE;
      const fieldCount = hasFields ? mutationEvent.batch.length : 0;

      countDiffEvent(buffer, operation.code, fieldCount, fieldCount);

      if (buffer.overflow) {
        continue;
      }

      const fields = [ ];

      if (hasFields) {
        const isCreate = operation === EntityOperation.CREATE;
        const batch = mutationEvent.batch;
        const serializer = entity.class.serializer;

        for (let j = 0; j < batch.length; j++) {
          const id = batch.ids[j];

          fields.push({
            name: serializer.getNameForFieldPathId(id),
            next: batch.values[j],
            previous: isCreate ? undefined : entity.getFieldById(id),
            type: serializer.getDefinitionForFieldPathId(id).toString()
          });
        }
      }

      buffer.events.push({
        className: entity.class.name,
        fields,
        handle: entity.handle,
        index: entity.index,
        operation: operation.code,
        serial: entity.serial
      });
    }
  });

  registerPre(InterceptorStage.DEMO_PACKET, (demoPacket) => {
    const tableBuffer = stringTableDiffRef.current;
    const commandBuffer = userCommandDiffRef.current;

    if (demoPacket.tick !== tableBuffer.tick) {
      startDiffTick(tableBuffer, demoPacket.tick);
      startDiffTick(commandBuffer, demoPacket.tick);
    }

    if (demoPacket.type === DemoPacketType.DEM_FULL_PACKET) {
      tableBuffer.fullSnapshot = true;
      tableBuffer.events = [ ];
      commandBuffer.fullSnapshot = true;
      commandBuffer.events = [ ];
    }
  });

  registerPre(InterceptorStage.STRING_TABLE, (demoPacket, messagePacket, events) => {
    const buffer = stringTableDiffRef.current;

    if (buffer.fullSnapshot) {
      return;
    }

    for (const mutationEvent of events) {
      const table = mutationEvent.table;

      if (mutationEvent.operation === StringTableOperation.CREATE) {
        countDiffEvent(buffer, 'CREATE', mutationEvent.entries.length, 0);

        if (buffer.overflow) {
          continue;
        }

        buffer.events.push({ entries: [ ], entryCount: mutationEvent.entries.length, operation: 'CREATE', tableCode: table.type.code });
      } else if (mutationEvent.operation === StringTableOperation.UPDATE && mutationEvent.entries.length > 0) {
        countDiffEvent(buffer, 'UPDATE', mutationEvent.entries.length, mutationEvent.entries.length);

        if (buffer.overflow) {
          continue;
        }

        const changes = mutationEvent.entries.map((entry) => ({ id: entry.id, key: entry.key, next: entry, previous: table.getEntryById(entry.id) }));

        buffer.events.push({ entries: changes, entryCount: changes.length, operation: 'UPDATE', tableCode: table.type.code });
      }
    }
  });

  if (hasUserCommands) {
    registerPost(InterceptorStage.USER_COMMAND, (demoPacket, messagePacket, events) => {
      const buffer = userCommandDiffRef.current;

      if (buffer.fullSnapshot) {
        return;
      }

      for (const commandEvent of events) {
        countDiffEvent(buffer, 'COMMAND', 0, 0);

        if (buffer.overflow) {
          continue;
        }

        buffer.events.push({ commandEvent, number: commandEvent.userCommand.number });
      }
    });
  }

  return () => unregisters.forEach((unregister) => unregister());
}
