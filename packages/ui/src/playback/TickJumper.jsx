import { Box, Button, Popover, TextField, Typography } from '@mui/material';
import { useState } from 'react';

import { useStore } from '../player/store';
import * as shared from '../theme/shared.styles';
import { FONT_SIZE, TEXT_COLORS } from '../theme/tokens';

export default function TickJumper({ player }) {
  const { ticks: { first, last }, tickStore } = player;

  const [ anchor, setAnchor ] = useState(null);
  const [ value, setValue ] = useState('');

  const tick = useStore(tickStore);

  const handleOpened = ({ currentTarget }) => {
    setAnchor(currentTarget);
    setValue(String(tick));
  };

  const handleSubmitted = (event) => {
    event.preventDefault();
    setAnchor(null);

    if (/^-?\d+$/.test(value)) {
      player.seek(Math.max(first, Math.min(last, Number(value))));
    }
  };

  return (
    <Box display='flex'>
      <Typography onClick={handleOpened} sx={styles.currentTick}>{tick}</Typography>
      <Typography sx={styles.tick}>&nbsp;/ {last}</Typography>

      <Popover
        anchorEl={anchor}
        anchorOrigin={{ horizontal: 'center', vertical: 'top' }}
        onClose={() => setAnchor(null)}
        open={anchor !== null}
        transformOrigin={{ horizontal: 'center', vertical: 'bottom' }}
      >
        <Box component='form' onSubmit={handleSubmitted} sx={styles.panel}>
          <TextField
            autoFocus
            onChange={({ target }) => setValue(target.value.replace(/[^0-9-]/g, ''))}
            size='small'
            slotProps={{ htmlInput: { 'aria-label': 'Tick' } }}
            sx={styles.input}
            value={value}
          />
          <Button color='secondary' disableElevation type='submit' variant='contained'>Go</Button>
        </Box>
      </Popover>
    </Box>
  );
}

const baseTick = { color: 'text.secondary', fontSize: FONT_SIZE.lg, fontVariantNumeric: 'tabular-nums' };

const styles = {
  tick: baseTick,

  currentTick: {
    ...baseTick,
    color: 'text.primary',
    cursor: 'pointer',
    textDecoration: `underline dashed ${TEXT_COLORS.disabled}`,
    textUnderlineOffset: '4px'
  },

  panel: { ...shared.popup, flexDirection: 'row', gap: 1, p: 1.5 },
  input: { width: 110 }
};
