import { Box, Button, Modal } from '@mui/material';

import PopupCard from '../Parser/components/PopupCard';

import { FONT_SIZE } from '../Parser/theme';

const NAME_SX = { color: 'text.primary', overflowWrap: 'anywhere' };
const ACTIONS_SX = { display: 'flex', gap: 1, justifyContent: 'flex-end' };
const BUTTON_SX = { fontSize: FONT_SIZE.md, textTransform: 'none' };
const CANCEL_BUTTON_SX = { ...BUTTON_SX, color: 'text.secondary' };

export default function OpenDemoModal({ name, onClose, onConfirm, size }) {
  return (
    <Modal open onClose={onClose}>
      <Box sx={{ outline: 'none' }}>
        <PopupCard onClose={onClose} title='Open in Parser'>
          <Box sx={NAME_SX}>{name}</Box>
          <Box>{size} will be downloaded.</Box>
          <Box sx={ACTIONS_SX}>
            <Button onClick={onClose} size='small' sx={CANCEL_BUTTON_SX}>Cancel</Button>
            <Button color='secondary' onClick={onConfirm} size='small' sx={BUTTON_SX} variant='contained'>Download</Button>
          </Box>
        </PopupCard>
      </Box>
    </Modal>
  );
}
