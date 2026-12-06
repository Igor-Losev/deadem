import { Button, Menu, MenuItem, Tooltip } from '@mui/material';
import { memo, useState } from 'react';

import * as shared from '../shared.styles';

import * as styles from './PlaybackSpeed.styles';

const RATES = [ 1, 2, 4, 8, 16, 32, 64, 128 ];

function PlaybackSpeed({ disabled, player, rate }) {
  const [ anchor, setAnchor ] = useState(null);

  const handleSelected = (value) => {
    setAnchor(null);
    player.setRate(value);
  };

  return (
    <>
      <Tooltip arrow title='Playback Speed'>
        <Button color='inherit' disabled={disabled} onClick={({ currentTarget }) => setAnchor(currentTarget)} sx={shared.toolbarButton}>{rate}x</Button>
      </Tooltip>

      <Menu
        anchorEl={anchor}
        anchorOrigin={{ horizontal: 'center', vertical: 'top' }}
        onClose={() => setAnchor(null)}
        open={anchor !== null}
        transformOrigin={{ horizontal: 'center', vertical: 'bottom' }}
      >
        {RATES.map((value) => <MenuItem dense key={value} onClick={() => handleSelected(value)} selected={value === rate} sx={styles.rate}>{value}x</MenuItem>)}
      </Menu>
    </>
  );
}

export default memo(PlaybackSpeed);
