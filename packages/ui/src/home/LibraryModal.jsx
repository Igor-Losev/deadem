import { Modal, Paper } from '@mui/material';

import PopupHeader from '../components/PopupHeader';
import * as shared from '../shared.styles';

import Library from './Library';
import * as styles from './LibraryModal.styles';

export default function LibraryModal({ onClose, onDemoOpen, open }) {
  return (
    <Modal keepMounted onClose={onClose} open={open} slotProps={{ backdrop: { invisible: true } }} sx={shared.modal}>
      <Paper aria-label='Library' elevation={0} role='dialog' sx={styles.window}>
        <PopupHeader onClose={onClose} title='Library' />
        <Library onDemoOpen={onDemoOpen} />
      </Paper>
    </Modal>
  );
}
