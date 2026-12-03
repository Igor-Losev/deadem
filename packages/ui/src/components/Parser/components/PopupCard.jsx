import InsertDriveFileOutlinedIcon from '@mui/icons-material/InsertDriveFileOutlined';
import { Box, Paper, Typography } from '@mui/material';

import { BORDER_COLORS, BORDER_RADIUS_PX, ICON_SIZE, POPUP_SX, POPUP_TITLE_SX, SURFACE_COLORS } from './../theme';

const CARD_SX = { ...POPUP_SX, width: 'min(400px, calc(100vw - 32px))' };
const FILE_SX = {
  alignItems: 'center',
  backgroundColor: SURFACE_COLORS.header,
  border: `1px solid ${BORDER_COLORS.subtle}`,
  borderRadius: `${BORDER_RADIUS_PX.large}px`,
  display: 'flex',
  gap: 1,
  px: 1.5,
  py: 1
};
const FILE_NAME_SX = { color: 'text.primary', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' };
const ACTIONS_SX = { display: 'flex', gap: 1, justifyContent: 'flex-end' };

export default function PopupCard({ actions, children, description, fileName, title }) {
  return (
    <Paper elevation={0} sx={CARD_SX}>
      <div>
        <Typography component='h2' sx={POPUP_TITLE_SX}>{title}</Typography>
        {description && <Box mt={0.5}>{description}</Box>}
      </div>

      <Box sx={FILE_SX}>
        <InsertDriveFileOutlinedIcon sx={{ fontSize: ICON_SIZE.md }} />
        <Box sx={FILE_NAME_SX} title={fileName}>{fileName}</Box>
      </Box>

      {children}

      <Box sx={ACTIONS_SX}>{actions}</Box>
    </Paper>
  );
}
