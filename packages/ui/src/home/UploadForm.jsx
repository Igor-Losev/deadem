import UploadFileIcon from '@mui/icons-material/UploadFile';
import { Button } from '@mui/material';
import { forwardRef } from 'react';

import * as styles from './UploadForm.styles';

const UploadForm = forwardRef(({ onFileChange }, ref) => (
  <Button component='label' startIcon={<UploadFileIcon />} sx={styles.field} tabIndex={-1} variant='outlined'>
    Choose a .dem file or drop it here
    <input
      accept='.dem'
      hidden
      onChange={onFileChange}
      ref={ref}
      type='file'
    />
  </Button>
));

export default UploadForm;
