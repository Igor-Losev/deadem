import CloseIcon from '@mui/icons-material/Close';
import SearchIcon from '@mui/icons-material/Search';
import { IconButton, InputAdornment, TextField } from '@mui/material';

import { FONT_SIZE, ICON_SIZE } from './../theme';

const INPUT_SX = { fontSize: FONT_SIZE.md, height: 32 };
const CLEAR_BUTTON_SX = { color: 'text.tertiary', marginRight: '-8px', padding: '2px', '&:hover': { color: 'text.primary' } };

export default function FilterField({ icon: Icon = SearchIcon, onChange, placeholder, value }) {
  const handleKeyDown = (event) => {
    if (event.key === 'Escape') {
      onChange('');
    }
  };

  return (
    <TextField
      fullWidth
      onChange={(event) => onChange(event.target.value)}
      onKeyDown={handleKeyDown}
      placeholder={placeholder}
      size='small'
      slotProps={{
        input: {
          endAdornment: value === '' ? null : (
            <InputAdornment position='end'>
              <IconButton aria-label='Clear filter' onClick={() => onChange('')} size='small' sx={CLEAR_BUTTON_SX}>
                <CloseIcon sx={{ fontSize: ICON_SIZE.sm }} />
              </IconButton>
            </InputAdornment>
          ),
          startAdornment: (
            <InputAdornment position='start'>
              <Icon sx={{ color: 'text.tertiary', fontSize: ICON_SIZE.sm }} />
            </InputAdornment>
          ),
          sx: INPUT_SX
        }
      }}
      value={value}
    />
  );
}
