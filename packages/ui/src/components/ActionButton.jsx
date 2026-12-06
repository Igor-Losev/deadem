import { IconButton, Tooltip } from '@mui/material';

import { COLORS, ICON_SIZE } from '../theme/tokens';

export default function ActionButton({ active = false, disabled = false, icon: Icon, iconSize = 'sm', onClick, title }) {
  return (
    <Tooltip arrow title={title}>
      <IconButton aria-label={title} disabled={disabled} onClick={onClick} size='small' sx={active ? styles.activeButton : styles.button}>
        <Icon sx={styles.getIcon(iconSize)} />
      </IconButton>
    </Tooltip>
  );
}

const styles = {
  button: { color: 'text.secondary', '&:hover': { color: 'text.primary' } },
  activeButton: { color: COLORS.accent },
  getIcon: (size) => ({ fontSize: ICON_SIZE[size] })
};
