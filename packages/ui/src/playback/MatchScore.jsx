import { Box, Typography } from '@mui/material';
import { useMemo } from 'react';

import { useStore } from '../player/store';
import * as shared from '../theme/shared.styles';
import { FONT_SIZE, TEAM_COLORS } from '../theme/tokens';

function Team({ mirrored = false, team: { name, score, team } }) {
  return (
    <Box sx={mirrored ? styles.mirroredTeam : styles.team}>
      <Typography sx={styles.name}>{name}</Typography>
      <Typography sx={styles.getScore(team)}>{score}</Typography>
    </Box>
  );
}

export default function MatchScore({ game, player, seeking }) {
  const tick = useStore(player.tickStore, !seeking);

  const [ left, right ] = useMemo(() => game.getScore(player.getDemo()), [ game, player, tick ]);

  if (right === undefined) {
    return null;
  }

  return (
    <Box sx={styles.score}>
      <Team team={left} />
      <Typography sx={styles.map}>{player.fileHeader?.mapName || '—'}</Typography>
      <Team mirrored team={right} />
    </Box>
  );
}

const baseTeam = { alignItems: 'baseline', display: 'flex', flex: 1, gap: 1, justifyContent: 'flex-end', minWidth: 0, overflow: 'hidden' };

const styles = {
  score: { alignItems: 'center', borderBottom: 1, borderColor: 'divider', display: 'flex', gap: 2, height: 32, minWidth: 0, px: 2 },

  map: {
    ...shared.ellipsis,
    color: 'text.secondary',
    flex: '0 1 160px',
    fontSize: FONT_SIZE.sm,
    letterSpacing: '0.05em',
    minWidth: 48,
    textAlign: 'center',
    textTransform: 'uppercase'
  },

  team: baseTeam,
  mirroredTeam: { ...baseTeam, flexDirection: 'row-reverse' },
  name: { ...shared.ellipsis, color: 'text.secondary', fontSize: FONT_SIZE.sm },

  getScore: (number) => ({
    color: TEAM_COLORS[number],
    flexShrink: 0,
    fontSize: FONT_SIZE.lg,
    fontVariantNumeric: 'tabular-nums',
    fontWeight: 700
  })
};
