import { useCallback, useEffect, useRef, useState } from 'react';

import detectLibrary from '../libraries/detectLibrary';
import { loadLibraryModule } from '../libraries/libraries';

import {
  PACKET_HISTORY_SIZE,
  REFRESH_INTERVAL_PLAYER_TICK_MS
} from './config';
import { createDiffBuffer, registerDiffInterceptors } from './diffInterceptors';
import downloadBlob from './downloadBlob';
import { playRecordedTicks, seekToRecordedTick } from './recordedTicks';
import { createTickStore } from './tickStore';
import waitForPaint from './waitForPaint';

const DEMO_EXTENSION = '.dem';
const INITIAL_TICKS = { first: -1, last: -1 };
const INITIAL_PLAYER_ERROR = null;
const READING = { loadedBytes: 0, stage: 'read', totalBytes: 0 };

function formatPlayerError(operationLabel, error) {
  const details = error instanceof Error ? error.message : null;

  return details ? `${operationLabel}: ${details}` : operationLabel;
}

function getIsPlaybackInterruptedError(error) {
  return error instanceof Error && error.name === 'PlaybackInterruptedError';
}

export default function usePlayer(library, onLibraryChange, updatesEnabled = true) {
  const fileInputRef = useRef(null);
  const historyRef = useRef([]);
  const entityDiffRef = useRef(null);
  const stringTableDiffRef = useRef(null);
  const userCommandDiffRef = useRef(null);
  const runtimeLibraryRef = useRef(null);
  const loadRequestIdRef = useRef(0);
  const tickStoreRef = useRef(null);

  tickStoreRef.current ??= createTickStore();
  entityDiffRef.current ??= createDiffBuffer();
  stringTableDiffRef.current ??= createDiffBuffer();
  userCommandDiffRef.current ??= createDiffBuffer();

  const [ fileName, setFileName ] = useState(null);
  const [ fileHeader, setFileHeader ] = useState(null);
  const [ seeking, setSeeking ] = useState(false);
  const [ player, setPlayer ] = useState(null);
  const [ playing, setPlaying ] = useState(false);
  const [ rate, setRate ] = useState(1);
  const [ ticks, setTicks ] = useState(INITIAL_TICKS);
  const [ contentVersion, setContentVersion ] = useState(0);
  const [ playerError, setPlayerError ] = useState(INITIAL_PLAYER_ERROR);
  const [ loading, setLoading ] = useState(null);
  const [ loadedBlob, setLoadedBlob ] = useState(null);
  const [ undetectedBlob, setUndetectedBlob ] = useState(null);

  const playerRef = useRef(null);
  const playingRef = useRef(false);
  const seekingRef = useRef(false);
  const rateRef = useRef(1);
  const runtimeErrorsRef = useRef({ PlaybackInterruptedError: null });
  const downloadAbortRef = useRef(null);

  playerRef.current = player;
  playingRef.current = playing;
  seekingRef.current = seeking;
  rateRef.current = rate;

  const resetPlayer = useCallback(() => {
    const currentPlayer = playerRef.current;

    if (currentPlayer) {
      currentPlayer.dispose();
    }

    downloadAbortRef.current?.abort();
    downloadAbortRef.current = null;

    historyRef.current = [];
    runtimeErrorsRef.current = { PlaybackInterruptedError: null };

    tickStoreRef.current.setCurrent(-1);

    setPlayer(null);
    setFileName(null);
    setFileHeader(null);
    setPlaying(false);
    setRate(1);
    setSeeking(false);
    setTicks(INITIAL_TICKS);
    setContentVersion(0);
    setPlayerError(INITIAL_PLAYER_ERROR);
    setLoading(null);
    setLoadedBlob(null);
    setUndetectedBlob(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = null;
    }
  }, []);

  const syncTicks = useCallback(() => {
    const currentPlayer = playerRef.current;

    if (currentPlayer === null) {
      return;
    }

    const current = currentPlayer.getCurrentTick();

    tickStoreRef.current.setCurrent(current);

    setTicks({ first: currentPlayer.getFirstTick(), last: currentPlayer.getLastTick() });
    setContentVersion((version) => version + 1);
  }, []);

  const refreshContent = useCallback(() => {
    if (!seekingRef.current) {
      syncTicks();
    }
  }, [ syncTicks ]);

  useEffect(() => {
    if (updatesEnabled) {
      syncTicks();
    }
  }, [ updatesEnabled, syncTicks ]);

  useEffect(() => {
    if (player === null) {
      return;
    }

    const unregister = registerDiffInterceptors(player, runtimeLibraryRef.current, library.hasUserCommands, entityDiffRef, stringTableDiffRef, userCommandDiffRef);

    return () => {
      unregister();

      entityDiffRef.current = createDiffBuffer();
      stringTableDiffRef.current = createDiffBuffer();
      userCommandDiffRef.current = createDiffBuffer();
    };
  }, [ player, library?.hasUserCommands ]);

  const clearPlayerError = useCallback(() => setPlayerError(INITIAL_PLAYER_ERROR), []);

  const reportPlayerError = useCallback((operationLabel, error) => {
    setPlayerError({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      message: formatPlayerError(operationLabel, error)
    });
  }, []);

  const startPlayback = useCallback((playRate) => {
    const currentPlayer = playerRef.current;

    if (currentPlayer === null) {
      return;
    }

    setPlaying(true);

    playRecordedTicks(currentPlayer, playRate).then(() => {
      setPlaying(false);
      syncTicks();
    }).catch((err) => {
      if (!getIsPlaybackInterruptedError(err)) {
        setPlaying(false);
        reportPlayerError('Playback failed', err);
      }
    });
  }, [ reportPlayerError, syncTicks ]);

  const openDemo = async (name, getBlob, selectedLibrary = null) => {
    const requestId = loadRequestIdRef.current + 1;

    loadRequestIdRef.current = requestId;

    resetPlayer();
    setFileName(name);
    setLoading(READING);

    try {
      const blob = await getBlob();

      if (loadRequestIdRef.current !== requestId) {
        return;
      }

      downloadAbortRef.current = null;
      setLoading(READING);

      const demoLibrary = selectedLibrary ?? await detectLibrary(blob);

      if (loadRequestIdRef.current !== requestId) {
        return;
      }

      if (demoLibrary === null) {
        setLoading(null);
        setUndetectedBlob(blob);
        return;
      }

      const runtimeLibrary = await loadLibraryModule(demoLibrary);

      if (loadRequestIdRef.current !== requestId) {
        return;
      }

      const { DemoPacketType, InterceptorStage, ParserConfiguration, Player, PlaybackInterruptedError } = runtimeLibrary;
      const parserConfiguration = new ParserConfiguration({
        breakInterval: 100
      });
      const newPlayer = new Player(parserConfiguration);

      runtimeErrorsRef.current = { PlaybackInterruptedError };

      newPlayer.registerPostInterceptor(InterceptorStage.DEMO_PACKET, (demoPacket) => {
        if (demoPacket.type === DemoPacketType.DEM_FILE_HEADER) {
          setFileHeader((current) => current ?? demoPacket.data);
        }

        const history = historyRef.current;

        history.push(demoPacket);

        if (history.length > PACKET_HISTORY_SIZE) {
          history.splice(0, history.length - PACKET_HISTORY_SIZE);
        }
      });

      runtimeLibraryRef.current = runtimeLibrary;

      onLibraryChange(demoLibrary);
      setPlayer(newPlayer);

      await newPlayer.load(blob.stream());

      if (loadRequestIdRef.current !== requestId) {
        newPlayer.dispose();
        return;
      }

      const current = newPlayer.getCurrentTick();

      tickStoreRef.current.setCurrent(current);

      setTicks({ first: newPlayer.getFirstTick(), last: newPlayer.getLastTick() });
      setContentVersion((version) => version + 1);
      setLoadedBlob(blob);
      setLoading(null);
    } catch (err) {
      if (loadRequestIdRef.current !== requestId) {
        return;
      }

      downloadAbortRef.current?.abort();
      downloadAbortRef.current = null;

      setFileName(null);
      setLoading(null);
      reportPlayerError('Load failed', err);
    }
  };

  const handleFileOpened = (file) => {
    if (!file.name.toLowerCase().endsWith(DEMO_EXTENSION)) {
      reportPlayerError(`Only ${DEMO_EXTENSION} files can be opened, unpack archives first`);
      return;
    }

    openDemo(file.name, async () => file);
  };

  const handleFileChanged = (event) => {
    const file = event.target.files[0];

    if (file) {
      handleFileOpened(file);
    }
  };

  const handleLibrarySelected = (selectedLibrary) => openDemo(fileName, async () => undetectedBlob, selectedLibrary);

  const handleUrlOpened = (url, name) => {
    openDemo(name, () => {
      const controller = new AbortController();

      let lastPercent = -1;

      downloadAbortRef.current = controller;
      setLoading({ loadedBytes: 0, stage: 'download', totalBytes: 0 });

      return downloadBlob(url, controller.signal, (loadedBytes, totalBytes) => {
        const percent = totalBytes > 0 ? Math.floor(loadedBytes * 100 / totalBytes) : 0;

        if (percent !== lastPercent) {
          lastPercent = percent;
          setLoading({ loadedBytes, stage: 'download', totalBytes });
        }
      });
    });
  };

  useEffect(() => {
    if (!playing || !player || !updatesEnabled) {
      return;
    }

    const pump = () => tickStoreRef.current.setCurrent(player.getCurrentTick());

    pump();

    const intervalId = setInterval(pump, REFRESH_INTERVAL_PLAYER_TICK_MS);

    return () => clearInterval(intervalId);
  }, [ playing, player, updatesEnabled ]);

  const handlePauseClicked = useCallback(() => {
    const currentPlayer = playerRef.current;

    if (!currentPlayer || !playingRef.current) {
      return;
    }

    currentPlayer.pause();
    setPlaying(false);
    syncTicks();
  }, [ syncTicks ]);

  const handlePlayClicked = useCallback(() => {
    if (!playerRef.current || seekingRef.current || playingRef.current) {
      return;
    }

    startPlayback(rateRef.current);
  }, [ startPlayback ]);

  const handleRateChange = useCallback((next) => {
    if (next === rateRef.current) {
      return;
    }

    setRate(next);

    if (playingRef.current && playerRef.current) {
      playerRef.current.pause();
      startPlayback(next);
    }
  }, [ startPlayback ]);

  const handleNextTick = useCallback(() => {
    if (playerRef.current === null || seekingRef.current) {
      return;
    }

    try {
      playerRef.current.nextTick();
      syncTicks();
    } catch (err) {
      reportPlayerError('Next tick failed', err);
    }
  }, [ reportPlayerError, syncTicks ]);

  const handlePrevTick = useCallback(() => {
    if (playerRef.current === null || seekingRef.current) {
      return;
    }

    historyRef.current = [];
    setSeeking(true);

    playerRef.current.prevTick()
      .then(() => syncTicks())
      .catch((err) => reportPlayerError('Previous tick failed', err))
      .finally(() => setSeeking(false));
  }, [ reportPlayerError, syncTicks ]);

  const seekTo = useCallback((tick) => {
    const currentPlayer = playerRef.current;

    if (currentPlayer === null || seekingRef.current || tick === undefined) {
      return;
    }

    const wasPlaying = playingRef.current;

    setPlaying(false);
    setSeeking(true);
    tickStoreRef.current.setCurrent(tick);
    currentPlayer.pause();

    waitForPaint().then(() => seekToRecordedTick(currentPlayer, tick, historyRef)).then(() => {
      syncTicks();

      if (wasPlaying) {
        startPlayback(rateRef.current);
      }
    }).catch((err) => reportPlayerError('Seek failed', err))
      .finally(() => setSeeking(false));
  }, [ reportPlayerError, syncTicks, startPlayback ]);

  const handleSeekToStart = useCallback(() => seekTo(playerRef.current?.getFirstTick()), [ seekTo ]);
  const handleSeekToEnd = useCallback(() => seekTo(playerRef.current?.getLastTick()), [ seekTo ]);
  const handleSeek = useCallback((tick) => seekTo(tick), [ seekTo ]);

  const handleResetClicked = useCallback(() => {
    loadRequestIdRef.current += 1;
    resetPlayer();
  }, [ resetPlayer ]);

  const demo = player?.getDemo() ?? null;

  return {
    demo, fileName, fileHeader, loading, loadedBlob, undetectedBlob, playing, rate, seeking, ticks, tickStore: tickStoreRef.current, contentVersion, playerError,
    fileInputRef, historyRef, entityDiffRef, stringTableDiffRef, userCommandDiffRef,
    clearPlayerError, refreshContent,
    handleFileChanged, handleFileOpened, handleLibrarySelected, handleUrlOpened, handleResetClicked,
    handlePlayClicked, handlePauseClicked, handleRateChange,
    handleNextTick, handlePrevTick, handleSeek,
    handleSeekToStart, handleSeekToEnd
  };
}
