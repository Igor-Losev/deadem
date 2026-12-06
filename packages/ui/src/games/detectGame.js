import loadLibrary from '#loadLibrary';

import { GAMES } from './games';

const HEADER_SIZE_BYTES = 4096;

/**
 * The header of a demo is the same in all games, so any library can read it.
 */
async function readGameDirectory(blob) {
  const { DemoPacketType, InterceptorStage, Logger, Parser, ParserConfiguration } = await loadLibrary(GAMES[0].code);
  const parser = new Parser(ParserConfiguration.DEFAULT, Logger.NOOP);

  let gameDirectory = '';

  parser.registerPostInterceptor(InterceptorStage.DEMO_PACKET, ({ data, type }) => {
    if (type === DemoPacketType.DEM_FILE_HEADER) {
      gameDirectory = data.gameDirectory;
    }
  });

  await parser.parse(blob.slice(0, HEADER_SIZE_BYTES).stream()).catch(() => { });
  await parser.dispose();

  return gameDirectory.split(/[\\/]/).pop();
}

export default async function detectGame(blob) {
  const gameDirectory = await readGameDirectory(blob);

  return GAMES.find(({ directory }) => directory === gameDirectory) ?? null;
}
