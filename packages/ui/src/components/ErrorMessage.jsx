import { Alert, Snackbar } from '@mui/material';

import * as styles from './ErrorMessage.styles';

export default function ErrorMessage({ error, onClose }) {
  return (
    <Snackbar
      anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      autoHideDuration={5000}
      key={error?.id}
      onClose={onClose}
      open={error !== null}
    >
      <Alert onClose={onClose} severity='error' sx={styles.message} variant='filled'>{error?.message}</Alert>
    </Snackbar>
  );
}
