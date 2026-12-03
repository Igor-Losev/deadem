import { loadLibraryModule } from '../../libraries';

import getGame from './games/getGame';

/**
 * Keeps one tick per event, so that the list is always as long as the counter.
 * The counter goes down when a round is restored.
 */
function syncTicks(ticks, count, tick) {
  while (ticks.length < count) {
    ticks.push(tick);
  }

  ticks.length = count;
}

/**
 * Posts a track, the ticks of one counter, every time the counter changes.
 */
async function postTracks(blob, library) {
  const { InterceptorStage, Logger, MessagePacketType, Parser, ParserConfiguration } = await loadLibraryModule(library);
  const game = getGame(library);
  const configuration = new ParserConfiguration({
    entityClasses: game.eventClasses,
    messagePacketTypes: [ MessagePacketType.SVC_PACKET_ENTITIES ]
  });
  const parser = new Parser(configuration, Logger.NOOP);
  const demo = parser.getDemo();
  const tracks = new Map();

  parser.registerPostInterceptor(InterceptorStage.ENTITY_PACKET, ({ tick }, messagePacket, mutationEvents) => {
    if (mutationEvents.length === 0) {
      return;
    }

    for (const { count, key, name, team, type } of game.getCounters(demo)) {
      const id = `${type}:${key}`;

      if (!tracks.has(id)) {
        tracks.set(id, { team, ticks: new Array(count).fill(null) });
      }

      const track = tracks.get(id);

      if (track.ticks.length === count && track.team === team) {
        continue;
      }

      syncTicks(track.ticks, count, tick);
      track.team = team;

      self.postMessage({ id, key, name, team, ticks: track.ticks.filter((eventTick) => eventTick !== null), type });
    }
  });

  await parser.parse(blob.stream());
}

self.onmessage = async ({ data: { blob, library } }) => {
  await postTracks(blob, library);
  self.close();
};
