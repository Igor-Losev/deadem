import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import PauseIcon from '@mui/icons-material/Pause';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import SkipNextIcon from '@mui/icons-material/SkipNext';
import SkipPreviousIcon from '@mui/icons-material/SkipPrevious';
import { Box, IconButton, Tooltip } from '@mui/material';
import { memo } from 'react';

import ActionButton from '../components/ActionButton';
import { useStore } from '../player/store';

import usePlaybackKeys from './usePlaybackKeys';

function Controls({ disabled, player, playing }) {
  const PlayIcon = playing ? PauseIcon : PlayArrowIcon;
  const playTitle = playing ? 'Pause (Space)' : 'Play (Space)';

  usePlaybackKeys(player, disabled);

  const tick = useStore(player.tickStore, !playing);

  return (
    <Box sx={styles.controls}>
      <ActionButton disabled={disabled} icon={SkipPreviousIcon} iconSize='xl' onClick={() => player.seek(player.ticks.first)} title='Skip to Start' />
      <ActionButton disabled={disabled || playing || tick <= player.ticks.first} icon={ChevronLeftIcon} iconSize='xl' onClick={() => player.prevTick()} title='Previous Tick (←)' />

      <Tooltip arrow title={playTitle}>
        <IconButton aria-label={playTitle} disabled={disabled} onClick={() => player.togglePlayback()} sx={styles.playButton}>
          <PlayIcon />
        </IconButton>
      </Tooltip>

      <ActionButton disabled={disabled || playing} icon={ChevronRightIcon} iconSize='xl' onClick={() => player.nextTick()} title='Next Tick (→)' />
      <ActionButton disabled={disabled} icon={SkipNextIcon} iconSize='xl' onClick={() => player.seek(player.ticks.last)} title='Skip to End' />
    </Box>
  );
}

export default memo(Controls);

const styles = {
  controls: { alignItems: 'center', display: 'flex', gap: 0.5 },

  playButton: {
    mx: 0.5,
    p: '6px',
    '&, &.Mui-disabled': { backgroundColor: 'secondary.main', color: 'secondary.contrastText' },
    '&:hover': { backgroundColor: 'secondary.dark' }
  }
};
