import { Box, Button, Popover, TextField, Typography } from '@mui/material';
import { useState } from 'react';

import { useCurrentTick } from '../player/tickStore';

import * as styles from './TickJumper.styles';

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
      <Typography onClick={loaded ? handleOpen : undefined} sx={loaded ? styles.currentTick : styles.tick}>{loaded ? current : '—'}</Typography>
      <Typography sx={styles.tick}>&nbsp;/ {loaded ? ticks.last : '—'}</Typography>

      <Popover
        anchorEl={anchor}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        onClose={handleClose}
        open={Boolean(anchor)}
        transformOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Box sx={styles.panel}>
          <TextField
            autoFocus
            size='small'
            value={value}
            onChange={(event) => setValue(event.target.value.replace(/[^0-9-]/g, ''))}
            onKeyDown={(event) => { if (event.key === 'Enter') { handleApply(); } }}
            slotProps={{ htmlInput: { 'aria-label': 'Tick' } }}
            sx={styles.input}
          />
          <Button color='secondary' disableElevation onClick={handleApply} variant='contained'>Go</Button>
        </Box>
      </Popover>
    </>
  );
}
