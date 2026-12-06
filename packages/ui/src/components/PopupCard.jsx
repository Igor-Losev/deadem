import InsertDriveFileOutlinedIcon from '@mui/icons-material/InsertDriveFileOutlined';
import { Box, Paper } from '@mui/material';

import * as shared from '../theme/shared.styles';

import PopupHeader from './PopupHeader';

export default function PopupCard({ actions = null, children, fileName, fileSize = null, onCancel, title }) {
  return (
    <Paper elevation={0} sx={styles.card}>
      <PopupHeader closeTitle='Cancel' onClose={onCancel} title={title} />

      <Box sx={styles.body}>
        <Box sx={styles.file}>
          <InsertDriveFileOutlinedIcon fontSize='small' />
          <Box sx={styles.fileName} title={fileName}>{fileName}</Box>
          {fileSize}
        </Box>

        {children}
      </Box>

      {actions !== null && <Box sx={shared.popupFooter}>{actions}</Box>}
    </Paper>
  );
}

const styles = {
  card: { ...shared.popup, width: 'min(400px, calc(100vw - 32px))' },
  body: { display: 'flex', flexDirection: 'column', gap: 1.5, p: 1.5 },
  file: { alignItems: 'center', display: 'flex', gap: 1 },
  fileName: { ...shared.ellipsis, color: 'text.primary', flex: 1 }
};
