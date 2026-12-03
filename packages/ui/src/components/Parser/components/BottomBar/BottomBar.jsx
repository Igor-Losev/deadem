import ContentCutIcon from '@mui/icons-material/ContentCut';
import { Box, Button, Container, Paper } from '@mui/material';
import { memo, useMemo, useState } from 'react';

import { createClip, getClipRange } from './clip';
import ClipPanel from './ClipPanel';
import Controls, { PlaybackSpeed } from './Controls';
import EventFilter from './EventFilter';
import getSelectedTracks from './getSelectedTracks';
import SeekBar from './SeekBar';
import { TEAMS } from './teams';
import TickJumper from './TickJumper';
import TimeDisplay from './TimeDisplay';

import getGame from '../../games/getGame';
import useTimeline from '../../hooks/useTimeline';
import { BORDER_RADIUS_PX, FONT_SIZE } from '../../theme';

const CLIP_BUTTON_SX = { fontSize: FONT_SIZE.md, ml: 'auto', textTransform: 'none' };
const DEFAULT_TICKS = { first: -1, last: -1 };

function BottomBar({
  blob,
  demo,
  fileName,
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
  const [clip, setClip] = useState(null);
  const [chosenHiddenTypes, setChosenHiddenTypes] = useState(null);
  const [selection, setSelection] = useState(TEAMS[0]);

  const hiddenTypes = chosenHiddenTypes ?? getGame(library).hiddenEvents;
  const tracks = useMemo(() => Object.values(timeline), [timeline]);
  const visibleTracks = useMemo(
    () => getSelectedTracks(tracks, selection).filter(({ type }) => !hiddenTypes.includes(type)),
    [hiddenTypes, selection, tracks]
  );

  const handleTypeToggled = (type) => {
    setChosenHiddenTypes(hiddenTypes.includes(type) ? hiddenTypes.filter((hidden) => hidden !== type) : [ ...hiddenTypes, type ]);
  };

  const loaded = ticks.last > ticks.first;
  const disabled = !loaded || playing || seeking;
  const tickInterval = demo?.server?.tickInterval ?? null;

  const handleClipToggled = () => {
    setClip(clip === null ? createClip(tickStore.getCurrent(), ticks, tickInterval, selection.slot ?? null) : null);
  };

  return (
    <Container maxWidth={false} sx={{ bottom: 0, left: 0, position: 'fixed', right: 0, zIndex: 'appBar' }}>
      <Box
        component={Paper}
        elevation={0}
        sx={{
          borderBottomLeftRadius: 0,
          borderBottomRightRadius: 0,
          borderTopLeftRadius: `${BORDER_RADIUS_PX.large}px`,
          borderTopRightRadius: `${BORDER_RADIUS_PX.large}px`,
          display: 'flex',
          flexDirection: 'column',
          position: 'relative'
        }}
      >
        {clip !== null && (
          <ClipPanel
            blob={blob}
            clip={clip}
            fileName={fileName}
            library={library}
            onChange={setClip}
            onClose={handleClipToggled}
            tickInterval={tickInterval}
            ticks={ticks}
            tickStore={tickStore}
            tracks={tracks}
          />
        )}

        {gameInfo}

        <SeekBar
          clip={clip === null ? null : getClipRange(clip, ticks)}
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

          <Box alignItems='center' display='flex' flex={1} gap={1}>
            <PlaybackSpeed disabled={!loaded || seeking} onRateChange={onRateChange} rate={rate} />

            <Box alignItems='baseline' display='flex'>
              <TimeDisplay
                tickStore={tickStore}
                tickInterval={tickInterval}
                loaded={loaded}
                last={ticks.last}
              />
            </Box>

            <Button
              color='inherit'
              disabled={!loaded || tickInterval === null}
              onClick={handleClipToggled}
              startIcon={<ContentCutIcon />}
              sx={CLIP_BUTTON_SX}
            >
              Clip
            </Button>
          </Box>
        </Box>
      </Box>
    </Container>
  );
}

export default memo(BottomBar);
