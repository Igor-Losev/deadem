import getGame from '../../games/getGame';
import parseEntities from '../../libraries/parseEntities';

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
 * `missed` is the number of events that ended before the recording started.
 */
async function postTracks(blob, library) {
  const game = getGame(library);
  const tracksByType = {};

  await parseEntities(blob, library, game.eventClasses, (demo, tick) => {
    for (const { count, ended = count, key, team, type } of game.getCounters(demo)) {
      const tracks = tracksByType[type] ??= new Map();

      if (!tracks.has(key)) {
        tracks.set(key, { team, ticks: new Array(ended).fill(null) });
      }

      const track = tracks.get(key);

      if (track.ticks.length === count) {
        continue;
      }

      syncTicks(track.ticks, count, tick);

      const { name = '', slot } = game.getPlayers(demo).find((player) => player.key === key) ?? {};
      const missed = track.ticks.lastIndexOf(null) + 1;

      self.postMessage({ id: `${type}:${key}`, key, missed, name, slot, team: track.team, ticks: track.ticks.slice(missed), type });
    }
  });
}

self.onmessage = async ({ data: { blob, library } }) => {
  await postTracks(blob, library);
  self.close();
};
