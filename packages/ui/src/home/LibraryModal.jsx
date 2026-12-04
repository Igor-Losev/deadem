import { Modal, Paper } from '@mui/material';

import PopupHeader from '../components/PopupHeader';
import { SURFACE_COLORS } from '../theme';

import Library from './Library';

const MODAL_SX = { alignItems: 'center', display: 'flex', justifyContent: 'center' };
const WINDOW_SX = {
  backgroundColor: SURFACE_COLORS.panelOpaque,
  display: 'flex',
  flexDirection: 'column',
  maxHeight: '80vh',
  outline: 'none',
  overflow: 'hidden',
  width: 'min(1120px, calc(100vw - 64px))'
};
const SLOT_PROPS = { backdrop: { invisible: true } };

export default function LibraryModal({ onClose, onDemoOpen, open }) {
  return (
    <Modal keepMounted onClose={onClose} open={open} slotProps={SLOT_PROPS} sx={MODAL_SX}>
      <Paper aria-label='Library' elevation={0} role='dialog' sx={WINDOW_SX}>
        <PopupHeader onClose={onClose} title='Library' />
        <Library onDemoOpen={onDemoOpen} />
      </Paper>
    </Modal>
  );
}
