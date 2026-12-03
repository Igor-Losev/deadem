import { Box, Button, Modal } from '@mui/material';

import PopupCard from '../Parser/components/PopupCard';

const MODAL_SX = { alignItems: 'center', display: 'flex', justifyContent: 'center' };
const DIALOG_SX = { outline: 'none' };

export default function OpenDemoModal({ name, onClose, onConfirm, size }) {
  return (
    <Modal onClose={onClose} open sx={MODAL_SX}>
      <Box aria-label='Open in Parser' role='dialog' sx={DIALOG_SX}>
        <PopupCard
          actions={<Button autoFocus color='secondary' disableElevation onClick={onConfirm} variant='contained'>Download and open</Button>}
          fileName={name}
          fileSize={size}
          onCancel={onClose}
          title='Open in Parser'
        />
      </Box>
    </Modal>
  );
}
