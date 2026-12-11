import ContentCutIcon from '@mui/icons-material/ContentCut';
import { Box, Button, Container, Paper } from '@mui/material';
import { memo, useState } from 'react';

import * as shared from '../theme/shared.styles';
import { BORDER_RADIUS_PX } from '../theme/tokens';

import { createClip } from './clip/clip';
import ClipPanel from './clip/ClipPanel';
import Controls from './Controls';
import MatchScore from './MatchScore';
import { CONTROLS_HEIGHT } from './playback';
import PlaybackSpeed from './PlaybackSpeed';
import TickJumper from './TickJumper';
import TimeDisplay from './TimeDisplay';
import EventFilter from './timeline/EventFilter';
import SeekBar from './timeline/SeekBar';
import useEventFilter from './timeline/useEventFilter';
import useTracks from './timeline/useTracks';

function PlaybackBar({ demoFile, playing, rate, seeking }) {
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

export default memo(PlaybackBar);

const styles = {
  container: { bottom: 0, left: 0, position: 'fixed', right: 0, zIndex: 'appBar' },

  bar: {
    borderBottom: 0,
    borderRadius: `${BORDER_RADIUS_PX.large}px ${BORDER_RADIUS_PX.large}px 0 0`,
    display: 'flex',
    flexDirection: 'column',
    position: 'relative'
  },

  controls: { alignItems: 'center', display: 'flex', gap: 2, height: CONTROLS_HEIGHT, overflowX: 'auto', px: 2 },
  side: { alignItems: 'center', display: 'flex', flex: 1, gap: 2, justifyContent: 'space-between' }
};
