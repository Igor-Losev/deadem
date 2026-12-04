import CloseIcon from '@mui/icons-material/Close';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { Box, Modal, Typography } from '@mui/material';
import { useCallback, useState } from 'react';

import * as shared from '../shared.styles';

import ActionButton from './ActionButton';
import * as styles from './DetailModal.styles';
import PanelToolbar from './PanelToolbar';

export default function DetailModal({ children, copyText, details, onClose, title }) {
  const [copied, setCopied] = useState(false);

  const canCopy = Boolean(copyText);

  const handleCopyClicked = useCallback(() => {
    if (!canCopy) {
      return;
    }

    navigator.clipboard.writeText(copyText).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, [canCopy, copyText]);

  return (
    <Modal open onClose={onClose}>
      <Box sx={styles.modal}>
        <PanelToolbar>
          <Box sx={styles.heading}>
            <Typography noWrap sx={shared.panelTitle} title={title}>{title}</Typography>
            {details.map(([ label, value ]) => (
              <Typography key={label} noWrap sx={styles.detail} title={String(value)}>
                {label}={value}
              </Typography>
            ))}
          </Box>
          {canCopy && <ActionButton icon={ContentCopyIcon} onClick={handleCopyClicked} title={copied ? 'Copied!' : 'Copy'} />}
          <ActionButton icon={CloseIcon} onClick={onClose} title='Close' />
        </PanelToolbar>

        <Box sx={styles.content}>
          {children}
        </Box>
      </Box>
    </Modal>
  );
}
