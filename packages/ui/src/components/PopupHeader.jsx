import CloseIcon from '@mui/icons-material/Close';
import { Box, Typography } from '@mui/material';

import ActionButton from './ActionButton';
import * as styles from './PopupHeader.styles';

export default function PopupHeader({ closeTitle = 'Close', onClose, title }) {
  return (
    <Box sx={styles.header}>
      <Typography component='h2' sx={styles.title}>{title}</Typography>
      <Box sx={styles.close}><ActionButton icon={CloseIcon} onClick={onClose} title={closeTitle} /></Box>
    </Box>
  );
}
