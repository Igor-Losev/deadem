import InsertDriveFileOutlinedIcon from '@mui/icons-material/InsertDriveFileOutlined';
import { Box, Typography } from '@mui/material';

import { BORDER_COLORS, BORDER_RADIUS_PX, FONT_SIZE, ICON_SIZE, SURFACE_COLORS } from './../theme';

const CARD_SX = {
  backgroundColor: SURFACE_COLORS.raised,
  border: `1px solid ${BORDER_COLORS.strong}`,
  borderRadius: '12px',
  boxShadow: '0 24px 64px rgba(0, 0, 0, 0.5)',
  color: 'text.secondary',
  display: 'flex',
  flexDirection: 'column',
  fontSize: FONT_SIZE.lg,
  gap: 2.5,
  lineHeight: 1.5,
  p: 3,
  width: 'min(440px, calc(100vw - 32px))'
};
const TITLE_SX = { color: 'text.primary', fontSize: '1.125rem', fontWeight: 600, lineHeight: 1.4 };
const FILE_SX = {
  alignItems: 'center',
  backgroundColor: SURFACE_COLORS.header,
  border: `1px solid ${BORDER_COLORS.subtle}`,
  borderRadius: `${BORDER_RADIUS_PX.large}px`,
  display: 'flex',
  gap: 1.25,
  px: 1.5,
  py: 1.25
};
const FILE_NAME_SX = { color: 'text.primary', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' };
const ACTIONS_SX = {
  display: 'flex',
  gap: 1,
  justifyContent: 'flex-end',
  '& .MuiButton-root': { fontSize: FONT_SIZE.lg, fontWeight: 500, height: 36, px: 2, textTransform: 'none' }
};

export default function PopupCard({ actions, children, description, fileName, title }) {
  return (
    <Box sx={CARD_SX}>
      <div>
        <Typography component='h2' sx={TITLE_SX}>{title}</Typography>
        {description && <Box mt={0.5}>{description}</Box>}
      </div>

      <Box sx={FILE_SX}>
        <InsertDriveFileOutlinedIcon sx={{ fontSize: ICON_SIZE.md }} />
        <Box sx={FILE_NAME_SX} title={fileName}>{fileName}</Box>
      </Box>

      {children}

      <Box sx={ACTIONS_SX}>{actions}</Box>
    </Box>
  );
}
