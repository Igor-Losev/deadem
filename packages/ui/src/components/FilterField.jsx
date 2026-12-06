import CloseIcon from '@mui/icons-material/Close';
import SearchIcon from '@mui/icons-material/Search';
import { IconButton, InputAdornment, TextField } from '@mui/material';

import { FONT_SIZE, ICON_SIZE } from '../theme/tokens';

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
              <IconButton aria-label='Clear filter' onClick={() => onChange('')} size='small' sx={styles.clearButton}>
                <CloseIcon sx={styles.clearIcon} />
              </IconButton>
            </InputAdornment>
          ),
          startAdornment: (
            <InputAdornment position='start'>
              <Icon sx={styles.searchIcon} />
            </InputAdornment>
          ),
          sx: styles.input
        }
      }}
      value={value}
    />
  );
}

const styles = {
  input: { fontSize: FONT_SIZE.md, height: 32 },
  searchIcon: { color: 'text.tertiary', fontSize: ICON_SIZE.sm },
  clearIcon: { fontSize: ICON_SIZE.sm },
  clearButton: { color: 'text.tertiary', marginRight: '-8px', padding: '2px', '&:hover': { color: 'text.primary' } }
};
