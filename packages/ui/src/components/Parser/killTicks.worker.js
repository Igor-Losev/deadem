import { loadLibraryModule } from '../../libraries';

import getGameAdapter from './components/MatchSummary/helpers/gameAdapters';

const SAMPLE_INTERVAL_TICKS = 16;

/**
 * Keeps one tick per kill, so that the list is always as long as the kill counter.
 * The counter goes down when a round is restored.
 */
function syncKillTicks(killTicks, kills, tick) {
  while (killTicks.length < kills) {
    killTicks.push(tick);
  }

  killTicks.length = kills;
}

async function postKillTicks(blob, library) {
  const { InterceptorStage, Logger, MessagePacketType, Parser, ParserConfiguration } = await loadLibraryModule(library);
  const adapter = getGameAdapter(library);
  const configuration = new ParserConfiguration({
    entityClasses: [ adapter.playerClass ],
    messagePacketTypes: [ MessagePacketType.SVC_PACKET_ENTITIES ]
  });
  const parser = new Parser(configuration, Logger.NOOP);
  const demo = parser.getDemo();
  const killTicksByPlayer = new Map();

  let sampledTick = -SAMPLE_INTERVAL_TICKS;

  parser.registerPostInterceptor(InterceptorStage.DEMO_PACKET, ({ tick }) => {
    if (tick - sampledTick < SAMPLE_INTERVAL_TICKS) {
      return;
    }

    sampledTick = tick;

    for (const player of adapter.getPlayers(demo)) {
      const key = adapter.getKey(player);
      const kills = adapter.getKills(player);

      if (!killTicksByPlayer.has(key)) {
        killTicksByPlayer.set(key, new Array(kills).fill(null));
      }

      const killTicks = killTicksByPlayer.get(key);

      if (killTicks.length !== kills) {
        syncKillTicks(killTicks, kills, tick);
        self.postMessage({ key, killTicks: killTicks.filter((killTick) => killTick !== null) });
      }
    }
  });

  await parser.parse(blob.stream());
}

self.onmessage = async ({ data: { blob, library } }) => {
  await postKillTicks(blob, library);
  self.close();
};
