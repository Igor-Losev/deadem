import { Box } from '@mui/material';

import { FONT_SIZE, ICON_SIZE } from '../theme/tokens';

export default function EmptyState({ icon: Icon = null, text }) {
  return (
    <Box sx={styles.container}>
      {Icon !== null && <Icon sx={styles.icon} />}
      {text}
    </Box>
  );
}

const styles = {
  container: {
    alignItems: 'center',
    color: 'text.tertiary',
    display: 'flex',
    flex: 1,
    flexDirection: 'column',
    fontSize: FONT_SIZE.md,
    gap: 1,
    justifyContent: 'center',
    minHeight: 140,
    width: '100%'
  },

  icon: { color: 'text.disabled', fontSize: ICON_SIZE.xl }
};
