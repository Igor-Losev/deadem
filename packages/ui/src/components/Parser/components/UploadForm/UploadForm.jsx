import UploadFileIcon from '@mui/icons-material/UploadFile';
import { Button, Tooltip } from '@mui/material';
import { forwardRef } from 'react';

import { BORDER_RADIUS_PX } from '../../theme';

const BUTTON_SX = { borderRadius: `${BORDER_RADIUS_PX.large}px`, boxShadow: '0 10px 28px rgba(0, 0, 0, 0.2)', minHeight: 36, width: 172 };

const UploadForm = forwardRef(({ onFileChange }, ref) => (
  <Tooltip title='Deadlock, Dota 2 or Counter-Strike 2 .dem file' arrow>
    <Button color='secondary' component='label' startIcon={<UploadFileIcon />} sx={BUTTON_SX} tabIndex={-1} variant='contained'>
      Inspect
      <input
        accept='.dem'
        hidden
        onChange={onFileChange}
        ref={ref}
        type='file'
      />
    </Button>
  </Tooltip>
));

export default UploadForm;
