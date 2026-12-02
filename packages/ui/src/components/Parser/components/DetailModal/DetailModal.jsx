import CloseIcon from '@mui/icons-material/Close';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { Box, Modal, Typography } from '@mui/material';
import { useCallback, useState } from 'react';

import ActionButton from './../ActionButton';
import PanelToolbar from './../PanelToolbar';

import { BORDER_COLORS, BORDER_RADIUS_PX, FONT_SIZE, SURFACE_COLORS } from './../../theme';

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
      <Box
        sx={{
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
        }}
      >
        <PanelToolbar>
          <Box alignItems='baseline' display='flex' flex={1} gap={0.75} minWidth={0}>
            <Typography fontSize={FONT_SIZE.md} fontWeight={600} noWrap title={title}>
              {title}
            </Typography>
            {details.map(([ label, value ]) => (
              <Typography key={label} color='text.tertiary' fontSize={FONT_SIZE.md} minWidth={0} noWrap title={String(value)}>
                {label}={value}
              </Typography>
            ))}
          </Box>
          {canCopy && <ActionButton icon={ContentCopyIcon} onClick={handleCopyClicked} title={copied ? 'Copied!' : 'Copy'} />}
          <ActionButton icon={CloseIcon} onClick={onClose} title='Close' />
        </PanelToolbar>

        <Box sx={{ flex: 1, overflow: 'auto', px: 2.5, py: 2 }}>
          {children}
        </Box>
      </Box>
    </Modal>
  );
}
