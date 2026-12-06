import ContentCutIcon from '@mui/icons-material/ContentCut';
import { Box, Button, Container, Paper } from '@mui/material';
import { memo, useState } from 'react';

import * as shared from '../shared.styles';

import * as styles from './BottomBar.styles';
import ClipPanel from './clip/ClipPanel';
import createClip from './clip/createClip';
import Controls from './Controls';
import MatchScore from './MatchScore';
import PlaybackSpeed from './PlaybackSpeed';
import TickJumper from './TickJumper';
import TimeDisplay from './TimeDisplay';
import EventFilter from './timeline/EventFilter';
import SeekBar from './timeline/SeekBar';
import useEventFilter from './timeline/useEventFilter';
import useTracks from './timeline/useTracks';

function BottomBar({ demoFile, playing, rate, seeking }) {
  const { blob, game, player } = demoFile;
  const { ticks } = player;

  const [ clip, setClip ] = useState(null);

  const tracks = useTracks(blob, game.code);
  const eventFilter = useEventFilter(game.hiddenEvents, tracks);

  const isSingleTick = ticks.first === ticks.last;

  const toggleClip = () => setClip(clip === null ? createClip(player, eventFilter.selection.slot) : null);

  return (
    <Container maxWidth={false} sx={styles.container}>
      <Paper elevation={0} sx={styles.bar}>
        {clip !== null && <ClipPanel clip={clip} demoFile={demoFile} onChange={setClip} onClose={toggleClip} tracks={tracks} />}
        {game.getScore !== undefined && <MatchScore game={game} player={player} seeking={seeking} />}

        <SeekBar clip={clip} player={player} playing={playing} tracks={eventFilter.visibleTracks} />

        <Box sx={styles.controls}>
          <Box sx={styles.side}>
            <EventFilter filter={eventFilter} tracks={tracks} />
            <TickJumper player={player} />
          </Box>

          <Controls disabled={isSingleTick || seeking} player={player} playing={playing} />

          <Box sx={styles.side}>
            <TimeDisplay player={player} />

            <Box display='flex' gap={1}>
              <PlaybackSpeed disabled={isSingleTick || seeking} player={player} rate={rate} />
              <Button color='inherit' disabled={isSingleTick} onClick={toggleClip} startIcon={<ContentCutIcon />} sx={shared.toolbarButton}>Clip</Button>
            </Box>
          </Box>
        </Box>
      </Paper>
    </Container>
  );
}

export default memo(BottomBar);
