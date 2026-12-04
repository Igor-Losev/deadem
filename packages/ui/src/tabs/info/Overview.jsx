import { Box } from '@mui/material';

import { formatTime } from '../../player/formatTime';

import * as styles from './Overview.styles';

function Fact({ label, value }) {
  return (
    <div>
      <Box sx={styles.value}>{value}</Box>
      <Box sx={styles.label}>{label}</Box>
    </div>
  );
}

export default function Overview({ demoFile: { game, player: { fileHeader, ticks: { first, interval, last } } } }) {
  return (
    <Box sx={styles.overview}>
      <Fact label={fileHeader?.serverName} value={game.name} />
      <Fact label='Duration' value={formatTime((last - first) * interval)} />
      <Fact label='Last Tick' value={last.toLocaleString('en-US')} />
      <Fact label='Tick Rate' value={interval === undefined ? '—' : Math.round(1 / interval)} />
    </Box>
  );
}
