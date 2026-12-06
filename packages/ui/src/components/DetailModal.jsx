import CloseIcon from '@mui/icons-material/Close';
import { Box, Modal, Typography } from '@mui/material';

import * as shared from '../theme/shared.styles';
import { BORDER_COLORS, BORDER_RADIUS_PX, FONT_SIZE, SURFACE_COLORS } from '../theme/tokens';

import ActionButton from './ActionButton';
import CopyButton from './CopyButton';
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

const styles = {
  modal: {
    backgroundColor: SURFACE_COLORS.sunken,
    border: `1px solid ${BORDER_COLORS.strong}`,
    borderRadius: `${BORDER_RADIUS_PX.large}px`,
    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.6)',
    display: 'flex',
    flexDirection: 'column',
    left: '50%',
    maxHeight: '80vh',
    maxWidth: '90vw',
    minHeight: 200,
    minWidth: 320,
    outline: 'none',
    overflow: 'hidden',
    position: 'absolute',
    resize: 'both',
    top: '50%',
    transform: 'translate(-50%, -50%)',
    width: 720
  },

  heading: { alignItems: 'baseline', display: 'flex', flex: 1, gap: 0.75, minWidth: 0 },
  detail: { color: 'text.tertiary', fontSize: FONT_SIZE.md, minWidth: 0 },

  content: {
    flex: 1,
    overflow: 'auto',
    px: 2.5,
    py: 2,
    '& pre': { color: 'text.primary', fontSize: FONT_SIZE.sm, lineHeight: 1.65, margin: 0 }
  }
};
