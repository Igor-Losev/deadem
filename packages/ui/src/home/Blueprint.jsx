import { Box } from '@mui/material';
import { useEffect, useState } from 'react';

import * as styles from './Blueprint.styles';

export default function Blueprint() {
  const [ loaded, setLoaded ] = useState(false);

  useEffect(() => {
    const image = new Image();

    image.onload = () => setLoaded(true);
    image.src = styles.BLUEPRINT_URL;
  }, []);

  return loaded && <Box sx={styles.blueprint} />;
}
