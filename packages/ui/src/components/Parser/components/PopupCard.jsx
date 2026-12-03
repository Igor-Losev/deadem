import CloseIcon from '@mui/icons-material/Close';
import { Box, Typography } from '@mui/material';

import ActionButton from './ActionButton';
import PanelToolbar from './PanelToolbar';

import { FONT_SIZE, POPUP_SX } from './../theme';

const CARD_SX = { ...POPUP_SX, position: 'fixed', width: 'min(440px, calc(100vw - 32px))', zIndex: 'appBar' };
const BODY_SX = { color: 'text.secondary', display: 'flex', flexDirection: 'column', fontSize: FONT_SIZE.md, gap: 1.5, lineHeight: 1.5, px: 2, py: 2 };

export default function PopupCard({ children, closeTitle = 'Close', onClose, title }) {
  return (
    <Box aria-label={title} role='dialog' sx={CARD_SX}>
      <PanelToolbar>
        <Typography flex={1} fontSize={FONT_SIZE.md} fontWeight={600} noWrap>{title}</Typography>
        <ActionButton icon={CloseIcon} onClick={onClose} title={closeTitle} />
      </PanelToolbar>

      <Box sx={BODY_SX}>{children}</Box>
    </Box>
  );
}
