import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import PauseIcon from '@mui/icons-material/Pause';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import SkipNextIcon from '@mui/icons-material/SkipNext';
import SkipPreviousIcon from '@mui/icons-material/SkipPrevious';
import { Box, Button, IconButton, Menu, MenuItem, Tooltip } from '@mui/material';
import { memo, useState } from 'react';

import ActionButton from '../components/ActionButton';
import { PLAYBACK_RATES } from '../player/config';
import * as shared from '../shared.styles';

import * as styles from './Controls.styles';

const Controls = memo(function Controls({
  disabled,
  loaded,
  onNextTick,
  onPauseClick,
  onPlayClick,
  onPrevTick,
  onSeekToEnd,
  onSeekToStart,
  playing,
  seeking
}) {
  const PlayIcon = playing ? PauseIcon : PlayArrowIcon;
  const playTitle = playing ? 'Pause' : 'Play';

  return (
    <Box alignItems='center' display='flex' gap={0.5}>
      <ActionButton disabled={!loaded || seeking} icon={SkipPreviousIcon} iconSize='xl' onClick={onSeekToStart} title='Skip to Start' />
      <ActionButton disabled={disabled} icon={ChevronLeftIcon} iconSize='xl' onClick={onPrevTick} title='Previous Tick' />

      <Tooltip arrow title={playTitle}>
        <IconButton aria-label={playTitle} disabled={disabled && !playing} onClick={playing ? onPauseClick : onPlayClick} sx={styles.playButton}>
          <PlayIcon />
        </IconButton>
      </Tooltip>

      <ActionButton disabled={disabled} icon={ChevronRightIcon} iconSize='xl' onClick={onNextTick} title='Next Tick' />
      <ActionButton disabled={!loaded || seeking} icon={SkipNextIcon} iconSize='xl' onClick={onSeekToEnd} title='Skip to End' />
    </Box>
  );
});

const PlaybackSpeed = memo(function PlaybackSpeed({ disabled, onRateChange, rate }) {
  const [menuAnchor, setMenuAnchor] = useState(null);

  const handleMenuOpened = (event) => setMenuAnchor(event.currentTarget);
  const handleMenuClosed = () => setMenuAnchor(null);

  const handleRateSelected = (value) => {
    setMenuAnchor(null);
    onRateChange(value);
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
