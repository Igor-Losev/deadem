import { IconButton, Tooltip } from '@mui/material';

import * as styles from './ActionButton.styles';

export default function ActionButton({ active = false, disabled = false, icon: Icon, iconSize = 'sm', onClick, title }) {
  return (
    <Tooltip arrow title={title}>
      <IconButton aria-label={title} disabled={disabled} onClick={onClick} size='small' sx={active ? styles.activeButton : styles.button}>
        <Icon sx={styles.getIcon(iconSize)} />
      </IconButton>
    </Tooltip>
  );
}
