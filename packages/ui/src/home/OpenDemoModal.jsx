import { Box, Button, Modal } from '@mui/material';

import PopupCard from '../components/PopupCard';
import * as shared from '../theme/shared.styles';

export default function OpenDemoModal({ name, onClose, onConfirm, size }) {
  return (
    <Modal onClose={onClose} open sx={shared.modal}>
      <Box aria-label='Open demo' role='dialog'>
        <PopupCard
          actions={<Button autoFocus color='secondary' disableElevation onClick={onConfirm} variant='contained'>Download and open</Button>}
          fileName={name}
          fileSize={size}
          onCancel={onClose}
          title='Open demo'
        />
      </Box>
    </Modal>
  );
}
