import { Box, Typography } from '@mui/material';
import { useMemo } from 'react';

import { useStore } from '../player/store';

import * as styles from './MatchScore.styles';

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
