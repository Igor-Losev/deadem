import { Box, Typography } from '@mui/material';

export default function MatchName({ match: { event, map, mapNumber, team1, team2 } }) {
  const details = [ mapNumber && `m${mapNumber}`, map, event ].filter(Boolean).join(' · ');

  return (
    <Box sx={styles.match}>
      <span>{team1} vs {team2}</span>
      {details !== '' && <Typography color='text.secondary' component='span' variant='caption'>{details}</Typography>}
    </Box>
  );
}

const styles = {
  match: { display: 'flex', flexDirection: 'column', lineHeight: 1.2 }
};
