import { useCallback, useEffect, useRef, useState } from 'react';

import { loadLibraryModule } from '../../../libraries';

import {
  DIFF_MAX_ROWS,
  PACKET_HISTORY_SIZE,
  REFRESH_INTERVAL_PLAYER_TICK_MS
} from '../config';
import { createTickStore } from '../tickStore';

const INITIAL_TICKS = { first: -1, last: -1 };
const INITIAL_PLAYER_ERROR = null;

function formatPlayerError(operationLabel, error) {
  const details = error instanceof Error ? error.message : null;

  return details ? `${operationLabel}: ${details}` : operationLabel;
}

function createDiffBuffer() {
  return { counts: { }, eventCount: 0, events: [ ], fullSnapshot: false, overflow: false, prevTick: -1, rowCount: 0, tick: -1, unitCount: 0 };
}

function startDiffTick(buffer, tick) {
  buffer.prevTick = buffer.tick;
  buffer.tick = tick;
  buffer.counts = { };
  buffer.eventCount = 0;
  buffer.events = [ ];
  buffer.fullSnapshot = false;
  buffer.overflow = false;
  buffer.rowCount = 0;
  buffer.unitCount = 0;
}

function countDiffEvent(buffer, operation, unitCount, rowUnitCount) {
  buffer.counts[operation] = (buffer.counts[operation] ?? 0) + 1;
  buffer.eventCount += 1;
  buffer.unitCount += unitCount;
  buffer.rowCount += 1 + rowUnitCount;

  if (!buffer.overflow && buffer.rowCount > DIFF_MAX_ROWS) {
    buffer.overflow = true;
    buffer.events = [ ];
  }
}

function getIsPlaybackInterruptedError(error) {
  return error instanceof Error && error.name === 'PlaybackInterruptedError';
}

export default function usePlayer(library, updatesEnabled = true) {
  const fileInputRef = useRef(null);
  const historyRef = useRef([]);
  const entityDiffRef = useRef(null);
  const stringTableDiffRef = useRef(null);
  const userCommandDiffRef = useRef(null);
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

  const playerRef = useRef(null);
  const playingRef = useRef(false);
  const seekingRef = useRef(false);
  const rateRef = useRef(1);
  const runtimeErrorsRef = useRef({ PlaybackInterruptedError: null });

  playerRef.current = player;
  playingRef.current = playing;
  seekingRef.current = seeking;
  rateRef.current = rate;

  const resetPlayer = useCallback(() => {
    const currentPlayer = playerRef.current;

    if (currentPlayer) {
      currentPlayer.dispose();
    }

    historyRef.current = [];
    entityDiffRef.current = createDiffBuffer();
    stringTableDiffRef.current = createDiffBuffer();
    userCommandDiffRef.current = createDiffBuffer();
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

  useEffect(() => {
    if (updatesEnabled) {
      syncTicks();
    }
  }, [ updatesEnabled, syncTicks ]);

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

    currentPlayer.play(playRate).then(() => {
      setPlaying(false);
      syncTicks();
    }).catch((err) => {
      if (!getIsPlaybackInterruptedError(err)) {
        setPlaying(false);
        reportPlayerError('Playback failed', err);
      }
    });
  }, [ reportPlayerError, syncTicks ]);

  const handleFileChanged = async (event) => {
    const file = event.target.files[0];
    const requestId = loadRequestIdRef.current + 1;

    loadRequestIdRef.current = requestId;

    if (!file) {
      return;
    }

    if (!library) {
      reportPlayerError('Select a game before loading a demo');
      return;
    }

    resetPlayer();
    setFileName(file.name);

    try {
      const runtimeLibrary = await loadLibraryModule(library);

      if (loadRequestIdRef.current !== requestId) {
        return;
      }

      const { DemoPacketType, EntityOperation, InterceptorStage, ParserConfiguration, Player, PlaybackInterruptedError, StringTableOperation } = runtimeLibrary;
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

      newPlayer.registerPreInterceptor(InterceptorStage.ENTITY_PACKET, (demoPacket, messagePacket, events) => {
        const buffer = entityDiffRef.current;

        if (demoPacket.tick !== buffer.tick) {
          startDiffTick(buffer, demoPacket.tick);
        }

        if (demoPacket.type === DemoPacketType.DEM_FULL_PACKET) {
          buffer.fullSnapshot = true;
          buffer.events = [];

          return;
        }

        for (let i = 0; i < events.length; i++) {
          const mutationEvent = events[i];
          const entity = mutationEvent.entity;
          const operation = mutationEvent.operation;
          const hasFields = operation === EntityOperation.UPDATE || operation === EntityOperation.CREATE;
          const fieldCount = hasFields ? mutationEvent.batch.length : 0;

          countDiffEvent(buffer, operation.code, fieldCount, fieldCount);

          if (buffer.overflow) {
            continue;
          }

          const fields = [];

          if (hasFields) {
            const isCreate = operation === EntityOperation.CREATE;
            const batch = mutationEvent.batch;
            const serializer = entity.class.serializer;

            for (let j = 0; j < batch.length; j++) {
              const id = batch.ids[j];

              fields.push({
                name: serializer.getNameForFieldPathId(id),
                next: batch.values[j],
                previous: isCreate ? undefined : entity.getFieldById(id),
                type: serializer.getDefinitionForFieldPathId(id).toString()
              });
            }
          }

          buffer.events.push({
            className: entity.class.name,
            fields,
            handle: entity.handle,
            index: entity.index,
            operation: operation.code,
            serial: entity.serial
          });
        }
      });

      newPlayer.registerPreInterceptor(InterceptorStage.DEMO_PACKET, (demoPacket) => {
        const tableBuffer = stringTableDiffRef.current;
        const commandBuffer = userCommandDiffRef.current;

        if (demoPacket.tick !== tableBuffer.tick) {
          startDiffTick(tableBuffer, demoPacket.tick);
          startDiffTick(commandBuffer, demoPacket.tick);
        }

        if (demoPacket.type === DemoPacketType.DEM_FULL_PACKET) {
          tableBuffer.fullSnapshot = true;
          tableBuffer.events = [ ];
          commandBuffer.fullSnapshot = true;
          commandBuffer.events = [ ];
        }
      });

      newPlayer.registerPreInterceptor(InterceptorStage.STRING_TABLE, (demoPacket, messagePacket, events) => {
        const buffer = stringTableDiffRef.current;

        if (buffer.fullSnapshot) {
          return;
        }

        for (const mutationEvent of events) {
          const table = mutationEvent.table;

          if (mutationEvent.operation === StringTableOperation.CREATE) {
            countDiffEvent(buffer, 'CREATE', mutationEvent.entries.length, 0);

            if (buffer.overflow) {
              continue;
            }

            buffer.events.push({ entries: [], entryCount: mutationEvent.entries.length, operation: 'CREATE', tableCode: table.type.code });
          } else if (mutationEvent.operation === StringTableOperation.UPDATE && mutationEvent.entries.length > 0) {
            countDiffEvent(buffer, 'UPDATE', mutationEvent.entries.length, mutationEvent.entries.length);

            if (buffer.overflow) {
              continue;
            }

            const changes = mutationEvent.entries.map((entry) => ({ id: entry.id, key: entry.key, next: entry, previous: table.getEntryById(entry.id) }));

            buffer.events.push({ entries: changes, entryCount: changes.length, operation: 'UPDATE', tableCode: table.type.code });
          }
        }
      });

      if (library.hasUserCommands) {
        newPlayer.registerPostInterceptor(InterceptorStage.USER_COMMAND, (demoPacket, messagePacket, events) => {
          const buffer = userCommandDiffRef.current;

          if (buffer.fullSnapshot) {
            return;
          }

          for (const commandEvent of events) {
            countDiffEvent(buffer, 'COMMAND', 0, 0);

            if (buffer.overflow) {
              continue;
            }

            buffer.events.push({ commandEvent, number: commandEvent.userCommand.number });
          }
        });
      }

      setPlayer(newPlayer);

      await newPlayer.load(file.stream());

      if (loadRequestIdRef.current !== requestId) {
        newPlayer.dispose();
        return;
      }

      const current = newPlayer.getCurrentTick();

      tickStoreRef.current.setCurrent(current);

      setTicks({ first: newPlayer.getFirstTick(), last: newPlayer.getLastTick() });
    } catch (err) {
      if (loadRequestIdRef.current === requestId) {
        setFileName(null);
      }

      reportPlayerError('Load failed', err);
    }
  };

  useEffect(() => {
    loadRequestIdRef.current += 1;
    resetPlayer();
  }, [ library?.key, resetPlayer ]);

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

    historyRef.current = [];
    setPlaying(false);
    setSeeking(true);
    tickStoreRef.current.setCurrent(tick);

    currentPlayer.seekToTick(tick).then(() => {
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
    demo, fileName, fileHeader, playing, rate, seeking, ticks, tickStore: tickStoreRef.current, contentVersion, playerError,
    fileInputRef, historyRef, entityDiffRef, stringTableDiffRef, userCommandDiffRef,
    clearPlayerError,
    handleFileChanged, handleResetClicked,
    handlePlayClicked, handlePauseClicked, handleRateChange,
    handleNextTick, handlePrevTick, handleSeek,
    handleSeekToStart, handleSeekToEnd
  };
}
