import UploadFileIcon from '@mui/icons-material/UploadFile';
import { Box } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { useEffect, useState } from 'react';

import { COLORS, ICON_SIZE, SURFACE_COLORS } from '../theme/tokens';

function getHasFiles(event) {
  return event.dataTransfer.types.includes('Files');
}

function getIsOverPage(event) {
  return document.getElementById('root').contains(event.target);
}

export default function DropOverlay({ onFileDrop }) {
  const [ dragging, setDragging ] = useState(false);

  useEffect(() => {
    const handleDragEntered = (event) => {
      if (getHasFiles(event) && getIsOverPage(event)) {
        setDragging(true);
      }
    };

    const handleDraggedOver = (event) => {
      if (getHasFiles(event)) {
        event.preventDefault();
        event.dataTransfer.dropEffect = getIsOverPage(event) ? 'copy' : 'none';
      }
    };

    window.addEventListener('dragenter', handleDragEntered);
    window.addEventListener('dragover', handleDraggedOver);

    return () => {
      window.removeEventListener('dragenter', handleDragEntered);
      window.removeEventListener('dragover', handleDraggedOver);
    };
  }, [ ]);

  const handleDropped = (event) => {
    event.preventDefault();
    setDragging(false);

    const file = event.dataTransfer.files[0];

    if (file) {
      onFileDrop(file);
    }
  };

  return dragging && (
    <Box onDragLeave={() => setDragging(false)} onDrop={handleDropped} sx={styles.overlay}>
      <Box sx={styles.frame}>
        <UploadFileIcon sx={styles.icon} />
        Drop the demo to open it
      </Box>
    </Box>
  );
}

const styles = {
  overlay: {
    backgroundColor: alpha(SURFACE_COLORS.page, 0.85),
    display: 'flex',
    inset: 0,
    position: 'fixed',
    zIndex: 'drawer'
  },

  frame: {
    alignItems: 'center',
    backgroundColor: COLORS.accentBackground,
    border: `2px dashed ${COLORS.accent}`,
    color: 'text.primary',
    display: 'flex',
    flex: 1,
    flexDirection: 'column',
    fontSize: '1.125rem',
    fontWeight: 600,
    gap: 1.5,
    justifyContent: 'center',
    pointerEvents: 'none'
  },

  icon: { color: COLORS.accent, fontSize: ICON_SIZE.xl }
};
