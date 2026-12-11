import CloseIcon from '@mui/icons-material/Close';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import { Paper, Snackbar } from '@mui/material';

import { FONT_SIZE, SURFACE_COLORS } from '../theme/tokens';

import ActionButton from './ActionButton';

export default function ErrorMessage({ error, onClose }) {
  return (
    <Snackbar anchorOrigin={{ horizontal: 'center', vertical: 'top' }} key={error?.id} open={error !== null} sx={styles.position}>
      <Paper elevation={0} role='alert' sx={styles.message}>
        <ErrorOutlineIcon color='error' fontSize='small' />
        {error?.message}
        <ActionButton icon={CloseIcon} onClick={onClose} title='Close' />
      </Paper>
    </Snackbar>
  );
}

const styles = {
  position: { top: { sm: 8 } },

  message: {
    alignItems: 'center',
    backgroundColor: SURFACE_COLORS.raised,
    display: 'flex',
    fontSize: FONT_SIZE.md,
    gap: 1,
    maxWidth: 640,
    minHeight: 40,
    overflowWrap: 'anywhere',
    pl: 1.5,
    pr: 0.75,
    py: 0.5
  }
};
