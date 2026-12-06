import { Box } from '@mui/material';

import * as styles from './EmptyState.styles';

export default function EmptyState({ icon: Icon = null, text }) {
  return (
    <Box sx={styles.container}>
      {Icon !== null && <Icon sx={styles.icon} />}
      {text}
    </Box>
  );
}
