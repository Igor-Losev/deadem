import UploadFileIcon from '@mui/icons-material/UploadFile';
import { Box } from '@mui/material';
import { useEffect, useState } from 'react';

import * as styles from './DropOverlay.styles';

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
