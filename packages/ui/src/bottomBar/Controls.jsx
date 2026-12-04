import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import PauseIcon from '@mui/icons-material/Pause';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import SkipNextIcon from '@mui/icons-material/SkipNext';
import SkipPreviousIcon from '@mui/icons-material/SkipPrevious';
import { Box, Button, IconButton, Menu, MenuItem, Tooltip } from '@mui/material';
import { memo, useState } from 'react';

import ActionButton from '../components/ActionButton';
import * as shared from '../shared.styles';

import * as styles from './Controls.styles';

const PLAYBACK_RATES = [ 1, 2, 4, 8, 16, 32, 64, 128 ];

const Controls = memo(function Controls({ disabled, player, playing }) {
  const PlayIcon = playing ? PauseIcon : PlayArrowIcon;
  const playTitle = playing ? 'Pause' : 'Play';

  return (
    <Box alignItems='center' display='flex' gap={0.5}>
      <ActionButton disabled={disabled} icon={SkipPreviousIcon} iconSize='xl' onClick={() => player.seek(player.ticks.first)} title='Skip to Start' />
      <ActionButton disabled={disabled || playing} icon={ChevronLeftIcon} iconSize='xl' onClick={() => player.prevTick()} title='Previous Tick' />

      <Tooltip arrow title={playTitle}>
        <IconButton aria-label={playTitle} disabled={disabled} onClick={() => playing ? player.pause() : player.play()} sx={styles.playButton}>
          <PlayIcon />
        </IconButton>
      </Tooltip>

      <ActionButton disabled={disabled || playing} icon={ChevronRightIcon} iconSize='xl' onClick={() => player.nextTick()} title='Next Tick' />
      <ActionButton disabled={disabled} icon={SkipNextIcon} iconSize='xl' onClick={() => player.seek(player.ticks.last)} title='Skip to End' />
    </Box>
  );
});

const PlaybackSpeed = memo(function PlaybackSpeed({ disabled, player, rate }) {
  const [menuAnchor, setMenuAnchor] = useState(null);

  const handleMenuOpened = (event) => setMenuAnchor(event.currentTarget);
  const handleMenuClosed = () => setMenuAnchor(null);

  const handleRateSelected = (value) => {
    setMenuAnchor(null);
    player.setRate(value);
  };

  return (
    <>
      <Tooltip arrow title='Playback Speed'>
        <Button color='inherit' disabled={disabled} onClick={handleMenuOpened} sx={shared.toolbarButton}>{rate}x</Button>
      </Tooltip>

      <Menu
        anchorEl={menuAnchor}
        anchorOrigin={{ horizontal: 'center', vertical: 'top' }}
        onClose={handleMenuClosed}
        open={menuAnchor !== null}
        transformOrigin={{ horizontal: 'center', vertical: 'bottom' }}
      >
        {PLAYBACK_RATES.map((value) => (
          <MenuItem dense key={value} onClick={() => handleRateSelected(value)} selected={value === rate} sx={styles.rateItem}>
            {value}x
          </MenuItem>
        ))}
      </Menu>
    </>
  );
});

export { PlaybackSpeed };
export default Controls;
