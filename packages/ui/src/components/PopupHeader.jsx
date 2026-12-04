import CloseIcon from '@mui/icons-material/Close';
import { Box, Typography } from '@mui/material';

import * as shared from '../shared.styles';

import ActionButton from './ActionButton';
import * as styles from './PopupHeader.styles';

export default function PopupHeader({ badge = null, closeTitle = 'Close', onClose, title }) {
  return (
    <Box sx={styles.header}>
      <Typography component='h2' sx={styles.title}>{title}</Typography>
      {badge !== null && <span style={shared.badge}>{badge}</span>}
      <Box sx={styles.close}><ActionButton icon={CloseIcon} onClick={onClose} title={closeTitle} /></Box>
    </Box>
  );
}
