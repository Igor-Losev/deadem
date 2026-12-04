import { useRef, useState } from 'react';

import detectLibrary from '../libraries/detectLibrary';
import { loadLibraryModule } from '../libraries/libraries';
import DemoPlayer from '../player/DemoPlayer';

import downloadBlob from './downloadBlob';

const DEMO_EXTENSION = '.dem';
const READING = { loadedBytes: 0, stage: 'read', totalBytes: 0 };

function createError(message) {
  return { id: Date.now(), message };
}

/**
 * Opens one demo at a time. Closing the demo or opening another one stops everything that belongs to the previous one.
 */
export default function useDemoFile() {
  const controllerRef = useRef(null);

  const [ demoFile, setDemoFile ] = useState(null);
  const [ error, setError ] = useState(null);
  const [ opening, setOpening ] = useState(null);

  const close = () => {
    controllerRef.current?.abort();

    setDemoFile(null);
    setError(null);
    setOpening(null);
  };

  const open = async (name, getBlob, selectedLibrary = null) => {
    close();

    const controller = new AbortController();
    const { signal } = controller;

    const handlePlayerFailed = (message) => {
      if (!signal.aborted) {
        setError(createError(message));
      }
    };

    controllerRef.current = controller;
    setOpening({ loading: READING, name });

    try {
      const blob = await getBlob(signal);

      signal.throwIfAborted();
      setOpening({ loading: READING, name });

      const library = selectedLibrary ?? await detectLibrary(blob);

      signal.throwIfAborted();

      if (library === null) {
        setOpening({ blob, loading: null, name });
        return;
      }

      const runtimeLibrary = await loadLibraryModule(library);

      signal.throwIfAborted();

      const player = new DemoPlayer(runtimeLibrary, library.hasUserCommands, handlePlayerFailed);

      signal.addEventListener('abort', () => player.dispose());
      await player.load(blob);
      signal.throwIfAborted();

      setDemoFile({ blob, library, name, player });
      setOpening(null);
    } catch (loadError) {
      if (!signal.aborted) {
        close();
        setError(createError(`Load failed: ${loadError.message}`));
      }
    }
  };

  const openFile = (file) => {
    if (!file.name.toLowerCase().endsWith(DEMO_EXTENSION)) {
      setError(createError(`Only ${DEMO_EXTENSION} files can be opened, unpack archives first`));
      return;
    }

    open(file.name, async () => file);
  };

  const openUrl = (url, name) => open(name, (signal) => {
    const handleProgress = (loadedBytes, totalBytes) => setOpening({ loading: { loadedBytes, stage: 'download', totalBytes }, name });

    handleProgress(0, 0);

    return downloadBlob(url, signal, handleProgress);
  });

  const selectLibrary = (library) => open(opening.name, async () => opening.blob, library);

  return { clearError: () => setError(null), close, demoFile, error, openFile, opening, openUrl, selectLibrary };
}
