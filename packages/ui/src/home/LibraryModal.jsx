import { Modal, Paper } from '@mui/material';

import PopupHeader from '../components/PopupHeader';
import * as shared from '../theme/shared.styles';
import { SURFACE_COLORS } from '../theme/tokens';

import Library from './Library';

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

const styles = {
  window: {
    backgroundColor: SURFACE_COLORS.panelOpaque,
    display: 'flex',
    flexDirection: 'column',
    height: 'min(600px, 80vh)',
    overflow: 'hidden',
    width: 'min(960px, calc(100vw - 64px))'
  }
};
