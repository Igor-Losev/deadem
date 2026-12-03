import CloseIcon from '@mui/icons-material/Close';
import { Box, Typography } from '@mui/material';

import { COUNT_BADGE_STYLE, FONT_SIZE } from './../theme';

import ActionButton from './ActionButton';

const HEADER_SX = { alignItems: 'center', borderBottom: 1, borderColor: 'divider', display: 'flex', flexShrink: 0, gap: 1, minHeight: 41, pl: 1.5, pr: 0.75 };
const TITLE_SX = { color: 'text.primary', fontSize: FONT_SIZE.lg, fontWeight: 600 };
const CLOSE_SX = { ml: 'auto' };

export default function PopupHeader({ badge = null, closeTitle = 'Close', onClose, title }) {
  return (
    <Box sx={HEADER_SX}>
      <Typography component='h2' sx={TITLE_SX}>{title}</Typography>
      {badge !== null && <span style={COUNT_BADGE_STYLE}>{badge}</span>}
      <Box sx={CLOSE_SX}><ActionButton icon={CloseIcon} onClick={onClose} title={closeTitle} /></Box>
    </Box>
  );
}
