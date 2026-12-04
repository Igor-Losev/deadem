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
import Cs2GameInfo from './Cs2GameInfo';
import TickJumper from './TickJumper';
import TimeDisplay from './TimeDisplay';
import EventFilter from './timeline/EventFilter';
import getSelectedTracks from './timeline/getSelectedTracks';
import SeekBar from './timeline/SeekBar';
import useTimeline from './timeline/useTimeline';

function BottomBar({ demoFile, playing, rate, seeking }) {
  const { blob, library, player } = demoFile;
  const { ticks, tickStore } = player;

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
  const tickInterval = player.getDemo().server?.tickInterval ?? null;

  const handleClipToggled = () => {
    setClip(clip === null ? createClip(tickStore.getCurrent(), ticks, tickInterval, selection.slot ?? null) : null);
  };

  return (
    <Container maxWidth={false} sx={styles.container}>
      <Paper elevation={0} sx={styles.bar}>
        {clip !== null && (
          <ClipPanel
            clip={clip}
            demoFile={demoFile}
            onChange={setClip}
            onClose={handleClipToggled}
            tickInterval={tickInterval}
            tracks={tracks}
          />
        )}

        {library.gameCode === 'cs2' && <Cs2GameInfo player={player} seeking={seeking} />}

        <SeekBar
          clip={clip === null ? null : getClipRange(clip)}
          player={player}
          playing={playing}
          tickInterval={tickInterval}
          tracks={visibleTracks}
        />

        <Box sx={styles.controls}>
          <Box sx={styles.side}>
            <EventFilter
              hiddenTypes={hiddenTypes}
              onSelectionChange={setSelection}
              onTypeToggle={handleTypeToggled}
              selection={selection}
              tracks={tracks}
            />
            <Box display='flex'>
              <TickJumper loaded={loaded} player={player} />
            </Box>
          </Box>

          <Controls disabled={!loaded || seeking} player={player} playing={playing} />

          <Box sx={styles.side}>
            <TimeDisplay loaded={loaded} player={player} tickInterval={tickInterval} />

            <Box display='flex' gap={1}>
              <PlaybackSpeed disabled={!loaded || seeking} player={player} rate={rate} />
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
