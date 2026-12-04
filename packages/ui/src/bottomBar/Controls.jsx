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
import { FONT_SIZE, ICON_SIZE, TOOLBAR_BUTTON_SX } from '../theme';

const PLAY_BUTTON_SX = {
  mx: 0.5,
  p: '6px',
  '&, &.Mui-disabled': { backgroundColor: 'secondary.main', color: 'secondary.contrastText' },
  '&:hover': { backgroundColor: 'secondary.dark' }
};
const PLAY_ICON_SX = { fontSize: ICON_SIZE.lg };
const RATE_ITEM_SX = { fontSize: FONT_SIZE.md, fontVariantNumeric: 'tabular-nums', justifyContent: 'center' };
const RATE_MENU_ANCHOR_ORIGIN = { horizontal: 'center', vertical: 'top' };
const RATE_MENU_TRANSFORM_ORIGIN = { horizontal: 'center', vertical: 'bottom' };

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
      <ActionButton disabled={!loaded || seeking} icon={SkipPreviousIcon} iconSize={ICON_SIZE.xl} onClick={onSeekToStart} title='Skip to Start' />
      <ActionButton disabled={disabled} icon={ChevronLeftIcon} iconSize={ICON_SIZE.xl} onClick={onPrevTick} title='Previous Tick' />

      <Tooltip arrow title={playTitle}>
        <IconButton aria-label={playTitle} disabled={disabled && !playing} onClick={playing ? onPauseClick : onPlayClick} sx={PLAY_BUTTON_SX}>
          <PlayIcon sx={PLAY_ICON_SX} />
        </IconButton>
      </Tooltip>

      <ActionButton disabled={disabled} icon={ChevronRightIcon} iconSize={ICON_SIZE.xl} onClick={onNextTick} title='Next Tick' />
      <ActionButton disabled={!loaded || seeking} icon={SkipNextIcon} iconSize={ICON_SIZE.xl} onClick={onSeekToEnd} title='Skip to End' />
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
        <Button color='inherit' disabled={disabled} onClick={handleMenuOpened} sx={TOOLBAR_BUTTON_SX}>{rate}x</Button>
      </Tooltip>

      <Menu
        anchorEl={menuAnchor}
        anchorOrigin={RATE_MENU_ANCHOR_ORIGIN}
        onClose={handleMenuClosed}
        open={menuAnchor !== null}
        transformOrigin={RATE_MENU_TRANSFORM_ORIGIN}
      >
        {PLAYBACK_RATES.map((value) => (
          <MenuItem dense key={value} onClick={() => handleRateSelected(value)} selected={value === rate} sx={RATE_ITEM_SX}>
            {value}x
          </MenuItem>
        ))}
      </Menu>
    </>
  );
});

export { PlaybackSpeed };
export default Controls;
