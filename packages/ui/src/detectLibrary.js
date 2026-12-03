import { LIBRARIES, loadLibraryModule } from './libraries';

const HEADER_SIZE_BYTES = 4096;

async function readGameDirectory(blob) {
  const { DemoPacketType, InterceptorStage, Logger, Parser, ParserConfiguration } = await loadLibraryModule(LIBRARIES[0]);
  const parser = new Parser(ParserConfiguration.DEFAULT, Logger.NOOP);

  let gameDirectory = '';

  parser.registerPostInterceptor(InterceptorStage.DEMO_PACKET, (demoPacket) => {
    if (demoPacket.type === DemoPacketType.DEM_FILE_HEADER) {
      gameDirectory = demoPacket.data.gameDirectory;
    }
  });

  await parser.parse(blob.slice(0, HEADER_SIZE_BYTES).stream()).catch(() => { });
  await parser.dispose();

  return gameDirectory.split(/[\\/]/).pop();
}

export default async function detectLibrary(blob) {
  const gameDirectory = await readGameDirectory(blob);

  return LIBRARIES.find((library) => library.gameDirectory === gameDirectory) ?? null;
}
