import InsertDriveFileOutlinedIcon from '@mui/icons-material/InsertDriveFileOutlined';
import { Box, Paper } from '@mui/material';

import * as shared from '../shared.styles';

import * as styles from './PopupCard.styles';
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
