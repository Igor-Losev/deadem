import { Box, Container, Paper } from '@mui/material';
import { memo, useMemo, useState } from 'react';

import Controls, { PlaybackSpeed } from './Controls';
import EventFilter from './EventFilter';
import getSelectedTracks from './getSelectedTracks';
import { TEAMS } from './PlayerFilter';
import SeekBar from './SeekBar';
import TickJumper from './TickJumper';
import TimeDisplay from './TimeDisplay';

import useTimeline from '../../hooks/useTimeline';
import { BORDER_RADIUS_PX } from '../../theme';

const DEFAULT_TICKS = { first: -1, last: -1 };

function BottomBar({
  blob,
  demo,
  gameInfo = null,
  height,
  library,
  onNextTick,
  onPauseClick,
  onPlayClick,
  onPrevTick,
  onRateChange,
  onSeek,
  onSeekToEnd,
  onSeekToStart,
  playing = false,
  rate = 1,
  seeking = false,
  tickStore,
  ticks = DEFAULT_TICKS
}) {
  const timeline = useTimeline(blob, library);
  const [hiddenTypes, setHiddenTypes] = useState([]);
  const [selection, setSelection] = useState(TEAMS[0]);

  const tracks = useMemo(() => Object.values(timeline), [timeline]);
  const visibleTracks = useMemo(
    () => getSelectedTracks(tracks, selection).filter(({ type }) => !hiddenTypes.includes(type)),
    [hiddenTypes, selection, tracks]
  );

  const handleTypeToggled = (type) => {
    setHiddenTypes((current) => current.includes(type) ? current.filter((hidden) => hidden !== type) : [ ...current, type ]);
  };

  const loaded = ticks.last > ticks.first;
  const disabled = !loaded || playing || seeking;
  const tickInterval = demo?.server?.tickInterval ?? null;

  return (
    <Container maxWidth={false} sx={{ bottom: 0, left: 0, position: 'fixed', right: 0 }}>
      <Box
        component={Paper}
        elevation={0}
        sx={{
          borderBottomLeftRadius: 0,
          borderBottomRightRadius: 0,
          borderTopLeftRadius: `${BORDER_RADIUS_PX.large}px`,
          borderTopRightRadius: `${BORDER_RADIUS_PX.large}px`,
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        {gameInfo}

        <SeekBar
          tracks={visibleTracks}
          ticks={ticks}
          tickStore={tickStore}
          tickInterval={tickInterval}
          disabled={!loaded}
          onSeek={onSeek}
          playing={playing}
        />

        <Box
          sx={{
            alignItems: 'center',
            display: 'flex',
            height: height || '60px',
            overflowX: 'auto',
            px: 2
          }}
        >
          <Box alignItems='center' display='flex' flex={1} gap={1} justifyContent='space-between' sx={{ mr: 1 }}>
            <EventFilter
              hiddenTypes={hiddenTypes}
              onSelectionChange={setSelection}
              onTypeToggle={handleTypeToggled}
              selection={selection}
              tracks={tracks}
            />

            <Box alignItems='baseline' display='flex'>
              <TickJumper
                ticks={ticks}
                tickStore={tickStore}
                loaded={loaded}
                onSeek={onSeek}
              />
            </Box>
          </Box>

          <Controls
            disabled={disabled}
            loaded={loaded}
            onNextTick={onNextTick}
            onPauseClick={onPauseClick}
            onPlayClick={onPlayClick}
            onPrevTick={onPrevTick}
            onSeekToEnd={onSeekToEnd}
            onSeekToStart={onSeekToStart}
            playing={playing}
            seeking={seeking}
          />

          <Box alignItems='center' display='flex' flex={1} gap={0.5} justifyContent='space-between'>
            <PlaybackSpeed disabled={!loaded || seeking} onRateChange={onRateChange} rate={rate} />

            <Box alignItems='baseline' display='flex'>
              <TimeDisplay
                tickStore={tickStore}
                tickInterval={tickInterval}
                loaded={loaded}
                last={ticks.last}
              />
            </Box>
          </Box>
        </Box>
      </Box>
    </Container>
  );
}

export default memo(BottomBar);
