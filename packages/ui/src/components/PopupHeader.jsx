import CloseIcon from '@mui/icons-material/Close';
import { Box, Typography } from '@mui/material';

import { FONT_SIZE } from '../theme/tokens';

import ActionButton from './ActionButton';

export default function PopupHeader({ closeTitle = 'Close', onClose, title }) {
  return (
    <Box sx={styles.header}>
      <Typography component='h2' sx={styles.title}>{title}</Typography>
      <Box sx={styles.close}><ActionButton icon={CloseIcon} onClick={onClose} title={closeTitle} /></Box>
    </Box>
  );
}

const styles = {
  header: { alignItems: 'center', borderBottom: 1, borderColor: 'divider', display: 'flex', flexShrink: 0, gap: 1, minHeight: 41, pl: 1.5, pr: 0.75 },
  title: { color: 'text.primary', fontSize: FONT_SIZE.lg, fontWeight: 600 },
  close: { ml: 'auto' }
};
