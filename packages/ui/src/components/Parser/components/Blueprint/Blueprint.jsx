import { Box } from '@mui/material';
import { keyframes } from '@mui/material/styles';
import { useEffect, useState } from 'react';

const BLUEPRINT_URL = 'https://deadem.com/blueprint.webp';

const fadeIn = keyframes({ from: { opacity: 0 } });

const BLUEPRINT_SX = {
  animation: `${fadeIn} 0.8s ease-out`,
  background: `url(${BLUEPRINT_URL}) center / cover`,
  inset: 0,
  maskComposite: 'intersect',
  maskImage: 'radial-gradient(320px 200px, transparent 65%, black), linear-gradient(transparent, black 25%, black 75%, transparent)',
  opacity: 0.1,
  pointerEvents: 'none',
  position: 'fixed'
};

export default function Blueprint() {
  const [ loaded, setLoaded ] = useState(false);

  useEffect(() => {
    const image = new Image();

    image.onload = () => setLoaded(true);
    image.src = BLUEPRINT_URL;
  }, []);

  return loaded && <Box sx={BLUEPRINT_SX} />;
}
