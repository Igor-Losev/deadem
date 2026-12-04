import UploadFileIcon from '@mui/icons-material/UploadFile';
import { Button } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { forwardRef } from 'react';

import { BORDER_RADIUS_PX, COLORS, FONT_SIZE } from '../../theme';

const FIELD_SX = {
  backgroundColor: COLORS.accentBackground,
  borderColor: COLORS.accent,
  borderRadius: `${BORDER_RADIUS_PX.large}px`,
  color: 'text.primary',
  fontSize: FONT_SIZE.lg,
  fontWeight: 400,
  height: 48,
  maxWidth: '100%',
  px: 2.5,
  textTransform: 'none',
  width: 400,
  '&:hover': { backgroundColor: alpha(COLORS.accent, 0.2), borderColor: COLORS.accent },
  '& .MuiButton-startIcon': { color: COLORS.accent, ml: 0, mr: 1.5 }
};

const UploadForm = forwardRef(({ onFileChange }, ref) => (
  <Button component='label' startIcon={<UploadFileIcon />} sx={FIELD_SX} tabIndex={-1} variant='outlined'>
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
