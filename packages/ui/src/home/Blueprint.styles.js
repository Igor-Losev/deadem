import { keyframes } from '@mui/material/styles';

export const BLUEPRINT_URL = 'https://deadem.com/blueprint.webp';
const fadeIn = keyframes({ from: { opacity: 0 } });

export const blueprint = {
  animation: `${fadeIn} 0.8s ease-out`,
  background: `url(${BLUEPRINT_URL}) center / cover`,
  inset: 0,
  maskComposite: 'intersect',
  maskImage: 'radial-gradient(320px 200px, transparent 65%, black), linear-gradient(transparent, black 25%, black 75%, transparent)',
  opacity: 0.1,
  pointerEvents: 'none',
  position: 'fixed'
};
