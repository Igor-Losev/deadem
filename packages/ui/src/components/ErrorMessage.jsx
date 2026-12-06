import CloseIcon from '@mui/icons-material/Close';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import { Paper, Snackbar } from '@mui/material';

import ActionButton from './ActionButton';
import * as styles from './ErrorMessage.styles';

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
