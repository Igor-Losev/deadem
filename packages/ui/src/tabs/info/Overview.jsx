import { Box } from '@mui/material';

import { formatTime } from '../../player/player';
import { BORDER_COLORS, BORDER_RADIUS_PX, COLORS, FONT_SIZE } from '../../theme/tokens';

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

const styles = {
  overview: {
    background: `linear-gradient(90deg, ${COLORS.accentBackground}, transparent)`,
    border: `1px solid ${BORDER_COLORS.subtle}`,
    borderRadius: `${BORDER_RADIUS_PX.large}px`,
    columnGap: 6,
    display: 'flex',
    flexWrap: 'wrap',
    mb: 2,
    px: 3,
    py: 2.5,
    rowGap: 2,
    '& > :first-of-type': { flex: 1, minWidth: 280 }
  },

  value: { color: 'text.primary', fontSize: '1.375rem', fontWeight: 600, lineHeight: 1.3 },
  label: { color: 'text.secondary', fontSize: FONT_SIZE.md }
};
