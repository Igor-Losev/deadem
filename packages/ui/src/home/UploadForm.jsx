import UploadFileIcon from '@mui/icons-material/UploadFile';
import { Button } from '@mui/material';

import * as styles from './UploadForm.styles';

export default function UploadForm({ onFileOpen }) {
  const handleChanged = ({ target }) => {
    onFileOpen(target.files[0]);
    target.value = '';
  };

  return (
    <Button component='label' startIcon={<UploadFileIcon />} sx={styles.field} tabIndex={-1} variant='outlined'>
      Choose a .dem file or drop it here
      <input accept='.dem' hidden onChange={handleChanged} type='file' />
    </Button>
  );
}
