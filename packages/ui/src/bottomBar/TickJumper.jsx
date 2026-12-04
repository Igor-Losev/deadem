import { Box, Button, Popover, TextField, Typography } from '@mui/material';
import { useState } from 'react';

import { useCurrentTick } from '../player/tickStore';
import { FONT_SIZE, POPUP_SX, TEXT_COLORS } from '../theme';

const PANEL_SX = { ...POPUP_SX, flexDirection: 'row', gap: 1, p: 1.5 };

export default function TickJumper({ ticks, tickStore, loaded, onSeek }) {
  const [anchor, setAnchor] = useState(null);
  const [value, setValue] = useState('');

  const current = useCurrentTick(tickStore);

  const handleOpen = (event) => {
    setValue(String(current));
    setAnchor(event.currentTarget);
  };

  const handleClose = () => setAnchor(null);

  const handleApply = () => {
    const tick = parseInt(value, 10);

    if (!isNaN(tick) && typeof onSeek === 'function') {
      onSeek(Math.max(ticks.first, Math.min(ticks.last, tick)));
    }

    setAnchor(null);
  };

  return (
    <>
      <Typography
        color='text.primary'
        fontSize={FONT_SIZE.lg}
        onClick={loaded ? handleOpen : undefined}
        sx={{
          cursor: loaded ? 'pointer' : 'default',
          fontVariantNumeric: 'tabular-nums',
          textDecoration: loaded ? `underline dashed ${TEXT_COLORS.disabled}` : 'none',
          textUnderlineOffset: '4px'
        }}
      >
        {loaded ? current : '—'}
      </Typography>
      <Typography color='text.secondary' fontSize={FONT_SIZE.lg} sx={{ fontVariantNumeric: 'tabular-nums' }}>
        &nbsp;/ {loaded ? ticks.last : '—'}
      </Typography>

      <Popover
        anchorEl={anchor}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        onClose={handleClose}
        open={Boolean(anchor)}
        transformOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Box sx={PANEL_SX}>
          <TextField
            autoFocus
            size='small'
            value={value}
            onChange={(event) => setValue(event.target.value.replace(/[^0-9-]/g, ''))}
            onKeyDown={(event) => { if (event.key === 'Enter') { handleApply(); } }}
            slotProps={{ htmlInput: { 'aria-label': 'Tick' } }}
            sx={{ width: 110 }}
          />
          <Button color='secondary' disableElevation onClick={handleApply} variant='contained'>Go</Button>
        </Box>
      </Popover>
    </>
  );
}
