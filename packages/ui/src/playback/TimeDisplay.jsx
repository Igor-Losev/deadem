import { Box, Tooltip, Typography } from '@mui/material';

import { formatTime } from '../player/player';
import { useStore } from '../player/store';
import { FONT_SIZE } from '../theme/tokens';

export default function TimeDisplay({ player: { ticks: { interval, last }, tickStore } }) {
  const tick = useStore(tickStore);

  return (
    <Tooltip arrow title='Demo timeline (not in-game clock)'>
      <Typography sx={styles.time}>
        {formatTime(tick * interval)}
        <Box color='text.secondary' component='span'>{' / '}{formatTime(last * interval)}</Box>
      </Typography>
    </Tooltip>
  );
}

const styles = {
  time: { color: 'text.primary', fontSize: FONT_SIZE.lg, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }
};
