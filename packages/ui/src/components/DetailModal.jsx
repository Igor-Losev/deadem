import CloseIcon from '@mui/icons-material/Close';
import { Box, Modal, Typography } from '@mui/material';

import * as shared from '../shared.styles';

import ActionButton from './ActionButton';
import CopyButton from './CopyButton';
import * as styles from './DetailModal.styles';
import PanelToolbar from './PanelToolbar';

export default function DetailModal({ children, details, getCopyText = null, onClose, title }) {
  return (
    <Modal onClose={onClose} open>
      <Box sx={styles.modal}>
        <PanelToolbar>
          <Box sx={styles.heading}>
            <Typography noWrap sx={shared.panelTitle} title={title}>{title}</Typography>
            {details.map(([ label, value ]) => (
              <Typography key={label} noWrap sx={styles.detail} title={String(value)}>{label}={value}</Typography>
            ))}
          </Box>
          {getCopyText !== null && <CopyButton getText={getCopyText} />}
          <ActionButton icon={CloseIcon} onClick={onClose} title='Close' />
        </PanelToolbar>

        <Box sx={styles.content}>{children}</Box>
      </Box>
    </Modal>
  );
}
