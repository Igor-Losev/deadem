import { getGame } from '../../games/games';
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
 * Posts a track, the ticks of one counter, when the counter appears and every time it changes.
 * A track without events still lists its player in the filters.
 * A player stays in the starting team, because CS2 teams switch sides.
 * `missed` is the number of events that ended before the recording started.
 */
async function postTracks(blob, game) {
  const tracks = new Map();

  await parseEntities(blob, game.code, game.eventClasses, (demo, tick) => {
    for (const { count, ended = count, key, team, type } of game.getCounters(demo)) {
      const id = `${type}:${key}`;

      if (!tracks.has(id)) {
        tracks.set(id, { team, ticks: new Array(ended).fill(null) });
      } else if (tracks.get(id).ticks.length === count) {
        continue;
      }

      const track = tracks.get(id);

      syncTicks(track.ticks, count, tick);

      const { name = '', slot } = game.getPlayers(demo).find((player) => player.key === key) ?? { };
      const missed = track.ticks.lastIndexOf(null) + 1;

      self.postMessage({ id, key, missed, name, slot, team: track.team, ticks: track.ticks.slice(missed), type });
    }
  });
}

self.onmessage = async ({ data: { blob, gameCode } }) => {
  await postTracks(blob, getGame(gameCode));
  self.close();
};
