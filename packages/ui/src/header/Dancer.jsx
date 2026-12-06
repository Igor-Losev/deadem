import { Box } from '@mui/material';
import { useState } from 'react';

import { useDancerAnimationFrame } from './animation-ai-rocket-science';
import * as styles from './Dancer.styles';
import DancerAnimation from './DancerAnimation';

const VIDEO_URL = 'aHR0cHM6Ly93d3cueW91dHViZS5jb20vd2F0Y2g/dj1kUXc0dzlXZ1hjUQ==';

export default function Dancer({ active = false }) {
  const [ hovered, setHovered ] = useState(false);

  const activeDancing = active || hovered;
  const frame = useDancerAnimationFrame(activeDancing);

  const handleClick = () => window.open(window.atob(VIDEO_URL), '_blank', 'noopener,noreferrer');

  return (
    <Box
      aria-label='Dancer'
      component='button'
      onBlur={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onClick={handleClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      sx={activeDancing ? styles.activeDancer : styles.dancer}
      type='button'
    >
      <DancerAnimation frame={frame} />
    </Box>
  );
}
