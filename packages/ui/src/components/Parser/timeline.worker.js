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
 * A player stays in the starting team, because CS2 teams switch sides.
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
  const tracksByType = {};

  parser.registerPostInterceptor(InterceptorStage.DEMO_PACKET, ({ tick }) => {
    for (const { count, key, team, type } of game.getCounters(demo)) {
      const tracks = tracksByType[type] ??= new Map();

      if (!tracks.has(key)) {
        tracks.set(key, { team, ticks: new Array(count).fill(null) });
      }

      const track = tracks.get(key);

      if (track.ticks.length === count) {
        continue;
      }

      syncTicks(track.ticks, count, tick);

      const { name = '', slot } = game.getPlayers(demo).find((player) => player.key === key);

      self.postMessage({ id: `${type}:${key}`, key, name, slot, team: track.team, ticks: track.ticks.filter((eventTick) => eventTick !== null), type });
    }
  });

  await parser.parse(blob.stream());
}

self.onmessage = async ({ data: { blob, library } }) => {
  await postTracks(blob, library);
  self.close();
};
