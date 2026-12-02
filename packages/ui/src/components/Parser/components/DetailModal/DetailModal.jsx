import { Close as CloseIcon, ContentCopy as ContentCopyIcon } from '@mui/icons-material';
import { Box, Chip, Modal, Typography } from '@mui/material';
import { useCallback, useState } from 'react';

import ActionButton from './../ActionButton';

import { BORDER_COLORS, BORDER_RADIUS_PX, COLORS, FONT_SIZE, SURFACE_COLORS } from './../../theme';

export default function DetailModal({ chipLabel, children, copyText, onClose, subtitle }) {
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
        <Box
          sx={{
            alignItems: 'center',
            backgroundColor: SURFACE_COLORS.raised,
            borderBottom: `1px solid ${BORDER_COLORS.subtle}`,
            display: 'flex',
            justifyContent: 'space-between',
            px: 2,
            py: 1
          }}
        >
          <Box alignItems='center' display='flex' gap={1} minWidth={0}>
            <Chip
              label={chipLabel}
              size='small'
              sx={{
                backgroundColor: COLORS.accentBackground,
                color: COLORS.accent,
                flexShrink: 0,
                fontSize: FONT_SIZE.xs,
                fontWeight: 600,
                height: 22
              }}
            />
            <Typography sx={{ color: 'text.secondary', fontSize: FONT_SIZE.xs, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {subtitle}
            </Typography>
          </Box>
          <Box display='flex' alignItems='center' gap={0.25}>
            {canCopy && <ActionButton icon={ContentCopyIcon} onClick={handleCopyClicked} title={copied ? 'Copied!' : 'Copy'} />}
            <ActionButton icon={CloseIcon} onClick={onClose} title='Close' />
          </Box>
        </Box>

        <Box sx={{ flex: 1, overflow: 'auto', px: 2.5, py: 2 }}>
          {children}
        </Box>
      </Box>
    </Modal>
  );
}
