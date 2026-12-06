import loadLibrary from '#loadLibrary';

import { getGame } from '../../games/games';

let indexedCutter = null;

async function createIndexedCutter(blob, { Cutter, Logger }) {
  const cutter = new Cutter(undefined, Logger.NOOP);

  await cutter.index(blob.stream());

  return cutter;
}

async function cut(blob, { from, slot, to }, gameCode) {
  const library = await loadLibrary(gameCode);

  indexedCutter ??= createIndexedCutter(blob, library);

  const cutter = await indexedCutter;
  const commands = slot === null ? [ ] : getGame(gameCode).getCameraCommands(library.ConsoleCommandType, slot);

  return new Blob([ await cutter.cut(blob.stream(), from, to, commands) ]);
}

self.onmessage = async ({ data: { blob, clip, gameCode } }) => {
  try {
    self.postMessage({ file: await cut(blob, clip, gameCode) });
  } catch (error) {
    self.postMessage({ error: error.message });
  }
};
