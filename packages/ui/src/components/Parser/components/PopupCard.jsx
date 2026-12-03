import InsertDriveFileOutlinedIcon from '@mui/icons-material/InsertDriveFileOutlined';
import { Box, Paper } from '@mui/material';

import { ICON_SIZE, POPUP_FOOTER_SX, POPUP_SX } from './../theme';

import PopupHeader from './PopupHeader';

const CARD_SX = { ...POPUP_SX, width: 'min(400px, calc(100vw - 32px))' };
const BODY_SX = { display: 'flex', flexDirection: 'column', gap: 1.5, p: 1.5 };
const FILE_SX = { alignItems: 'center', display: 'flex', gap: 1 };
const FILE_NAME_SX = { color: 'text.primary', flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' };

export default function PopupCard({ actions = null, children, fileName, fileSize = null, onCancel, title }) {
  return (
    <Paper elevation={0} sx={CARD_SX}>
      <PopupHeader closeTitle='Cancel' onClose={onCancel} title={title} />

      <Box sx={BODY_SX}>
        <Box sx={FILE_SX}>
          <InsertDriveFileOutlinedIcon sx={{ fontSize: ICON_SIZE.md }} />
          <Box sx={FILE_NAME_SX} title={fileName}>{fileName}</Box>
          {fileSize}
        </Box>

        {children}
      </Box>

      {actions !== null && <Box sx={POPUP_FOOTER_SX}>{actions}</Box>}
    </Paper>
  );
}
