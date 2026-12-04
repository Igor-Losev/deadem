import getGame from '../../games/getGame';
import { loadLibraryModule } from '../../libraries/libraries';

let indexedCutter = null;

async function createIndexedCutter(blob, { Cutter, Logger }) {
  const cutter = new Cutter(undefined, Logger.NOOP);

  await cutter.index(blob.stream());

  return cutter;
}

async function cut({ blob, from, library, slot, to }) {
  const libraryModule = await loadLibraryModule(library);

  indexedCutter ??= createIndexedCutter(blob, libraryModule);

  const cutter = await indexedCutter;
  const commands = slot === null ? [] : getGame(library).getCameraCommands(libraryModule.ConsoleCommandType, slot);

  return new Blob([ await cutter.cut(blob.stream(), from, to, commands) ]);
}

self.onmessage = async ({ data }) => {
  try {
    self.postMessage({ clip: await cut(data) });
  } catch (error) {
    self.postMessage({ error: error.message });
  }
};
