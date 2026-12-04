import { Box } from '@mui/material';

import * as styles from './TeamDot.styles';

export default function TeamDot({ team }) {
  return <Box component='span' sx={styles.getDot(team)} />;
}
