import { Box } from '@mui/material';
import { useState } from 'react';

import { COLORS } from '../theme/tokens';

import DancerAnimation from './DancerAnimation';
import useDancerAnimationFrame from './useDancerAnimationFrame';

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

const baseDancing = { color: COLORS.accent, opacity: 0.85, transform: 'scale(1.04)' };

const baseDancer = {
  alignItems: 'center',
  appearance: 'none',
  background: 'transparent',
  border: 0,
  color: 'text.secondary',
  cursor: 'pointer',
  display: 'inline-flex',
  height: 32,
  justifyContent: 'center',
  lineHeight: 0,
  opacity: 0.45,
  overflow: 'hidden',
  padding: 0,
  position: 'relative',
  transition: 'opacity 120ms ease, color 120ms ease, transform 120ms ease',
  width: 32,
  '&:active': { transform: 'none' },
  '&:hover': baseDancing,
  '&:focus-visible': { ...baseDancing, outline: '1px solid currentColor', outlineOffset: 2 },
  '& svg': { display: 'block', height: '100%', overflow: 'visible', pointerEvents: 'none', transform: 'scaleX(-1)', width: 'auto' }
};

const styles = {
  dancer: baseDancer,

  activeDancer: { ...baseDancer, ...baseDancing }
};
