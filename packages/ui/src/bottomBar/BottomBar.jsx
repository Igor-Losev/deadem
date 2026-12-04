import ContentCutIcon from '@mui/icons-material/ContentCut';
import { Box, Button, Container, Paper } from '@mui/material';
import { memo, useMemo, useState } from 'react';

import getGame from '../games/getGame';
import { TEAMS } from '../games/teams';
import * as shared from '../shared.styles';

import * as styles from './BottomBar.styles';
import { createClip, getClipRange } from './clip/clip';
import ClipPanel from './clip/ClipPanel';
import Controls, { PlaybackSpeed } from './Controls';
import TickJumper from './TickJumper';
import TimeDisplay from './TimeDisplay';
import EventFilter from './timeline/EventFilter';
import getSelectedTracks from './timeline/getSelectedTracks';
import SeekBar from './timeline/SeekBar';
import useTimeline from './timeline/useTimeline';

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
    <Container maxWidth={false} sx={styles.container}>
      <Paper elevation={0} sx={styles.bar}>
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
          clip={clip === null ? null : getClipRange(clip)}
          tracks={visibleTracks}
          ticks={ticks}
          tickStore={tickStore}
          tickInterval={tickInterval}
          disabled={!loaded}
          onSeek={onSeek}
          playing={playing}
        />

        <Box height={height} sx={styles.controls}>
          <Box sx={styles.side}>
            <EventFilter
              hiddenTypes={hiddenTypes}
              onSelectionChange={setSelection}
              onTypeToggle={handleTypeToggled}
              selection={selection}
              tracks={tracks}
            />
            <Box display='flex'>
              <TickJumper ticks={ticks} tickStore={tickStore} loaded={loaded} onSeek={onSeek} />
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

          <Box sx={styles.side}>
            <TimeDisplay tickStore={tickStore} tickInterval={tickInterval} loaded={loaded} last={ticks.last} />

            <Box display='flex' gap={1}>
              <PlaybackSpeed disabled={!loaded || seeking} onRateChange={onRateChange} rate={rate} />
              <Button color='inherit' disabled={!loaded || tickInterval === null} onClick={handleClipToggled} startIcon={<ContentCutIcon />} sx={shared.toolbarButton}>
                Clip
              </Button>
            </Box>
          </Box>
        </Box>
      </Paper>
    </Container>
  );
}

export default memo(BottomBar);
