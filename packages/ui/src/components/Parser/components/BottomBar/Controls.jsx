import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import PauseIcon from '@mui/icons-material/Pause';
import PlayCircleIcon from '@mui/icons-material/PlayCircle';
import SkipNextIcon from '@mui/icons-material/SkipNext';
import SkipPreviousIcon from '@mui/icons-material/SkipPrevious';
import { Box, IconButton, Menu, MenuItem, Tooltip, Typography } from '@mui/material';
import { memo, useState } from 'react';

import { PLAYBACK_RATES } from '../../config';
import { FONT_SIZE, ICON_SIZE } from '../../theme';

const CONTROL_ICON_SX = { fontSize: ICON_SIZE.xl };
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
  return (
    <Box alignItems='center' display='flex' gap={0.5}>
      <Tooltip arrow title='Skip to Start'>
        <IconButton disabled={!loaded || seeking} onClick={onSeekToStart}>
          <SkipPreviousIcon sx={CONTROL_ICON_SX} />
        </IconButton>
      </Tooltip>

      <Tooltip arrow title='Previous Tick'>
        <IconButton disabled={disabled} onClick={onPrevTick}>
          <ChevronLeftIcon sx={CONTROL_ICON_SX} />
        </IconButton>
      </Tooltip>

      {playing ? (
        <Tooltip arrow title='Pause'>
          <IconButton onClick={onPauseClick}>
            <PauseIcon sx={CONTROL_ICON_SX} />
          </IconButton>
        </Tooltip>
      ) : (
        <Tooltip arrow title='Play'>
          <IconButton disabled={disabled} onClick={onPlayClick}>
            <PlayCircleIcon sx={CONTROL_ICON_SX} />
          </IconButton>
        </Tooltip>
      )}

      <Tooltip arrow title='Next Tick'>
        <IconButton disabled={disabled} onClick={onNextTick}>
          <ChevronRightIcon sx={CONTROL_ICON_SX} />
        </IconButton>
      </Tooltip>

      <Tooltip arrow title='Skip to End'>
        <IconButton disabled={!loaded || seeking} onClick={onSeekToEnd}>
          <SkipNextIcon sx={CONTROL_ICON_SX} />
        </IconButton>
      </Tooltip>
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
        <IconButton disabled={disabled} onClick={handleMenuOpened} sx={{ marginLeft: '4px' }}>
          <Typography sx={{ fontSize: FONT_SIZE.md, fontWeight: 600, height: ICON_SIZE.xl, lineHeight: ICON_SIZE.xl, width: ICON_SIZE.xl }}>
            {rate}x
          </Typography>
        </IconButton>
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
