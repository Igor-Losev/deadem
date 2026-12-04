import { Box, Switch, Tooltip } from '@mui/material';

import * as styles from './FreezeToggle.styles';

export default function FreezeToggle({ frozen, onToggle }) {
  return (
    <Tooltip arrow title='Disables live UI re-rendering'>
      <Box component='label' sx={frozen ? styles.activeToggle : styles.toggle}>
        Freeze UI
        <Switch checked={frozen} onChange={onToggle} size='small' sx={styles.toggleSwitch} />
      </Box>
    </Tooltip>
  );
}
