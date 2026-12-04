import { Box, Typography } from '@mui/material';

import * as styles from './MatchName.styles';

export default function MatchName({ file: { id, meta } }) {
  if (!meta?.match) {
    return id;
  }

  const { event, map, mapNumber, team1, team2 } = meta.match;
  const details = [ mapNumber && `m${mapNumber}`, map, event ].filter(Boolean).join(' · ');

  return (
    <Box sx={styles.match}>
      <span>{team1} vs {team2}</span>
      {details !== '' && <Typography color='text.secondary' component='span' variant='caption'>{details}</Typography>}
    </Box>
  );
}
