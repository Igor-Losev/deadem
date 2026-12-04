import { Box, Tooltip, Typography } from '@mui/material';
import { useEffect, useRef, useState } from 'react';

import { formatTime } from '../player/formatTime';

import * as styles from './TimeDisplay.styles';

export default function TimeDisplay({ loaded, player, tickInterval }) {
  const { ticks, tickStore } = player;

  const showTime = loaded && tickInterval !== null;

  const currentLabelRef = useRef('—');
  const [currentLabel, setCurrentLabel] = useState('—');

  useEffect(() => {
    if (!showTime) {
      currentLabelRef.current = '—';

      setCurrentLabel('—');

      return undefined;
    }

    const updateCurrentLabel = () => {
      const nextLabel = formatTime(tickStore.getCurrent() * tickInterval);

      if (currentLabelRef.current !== nextLabel) {
        currentLabelRef.current = nextLabel;

        setCurrentLabel(nextLabel);
      }
    };

    updateCurrentLabel();

    return tickStore.subscribe(updateCurrentLabel);
  }, [showTime, tickInterval, tickStore]);

  return (
    <Tooltip title='Demo timeline (not in-game clock)' arrow>
      <Typography sx={styles.time}>
        {currentLabel}
        <Box color='text.secondary' component='span'>{' / '}{showTime ? formatTime(ticks.last * tickInterval) : '—'}</Box>
      </Typography>
    </Tooltip>
  );
}
