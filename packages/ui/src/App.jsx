import TroubleshootIcon from '@mui/icons-material/Troubleshoot';
import { Box, Container, Typography } from '@mui/material';
import { useEffect } from 'react';

import packageJson from '../package.json';

import * as styles from './App.styles';
import HeaderActions from './header/HeaderActions';
import { LIBRARIES, loadLibraryModule } from './libraries/libraries';
import Parser from './Parser';

export default function App() {
  useEffect(() => {
    LIBRARIES.forEach((library) => loadLibraryModule(library).catch(() => { }));
  }, []);

  return (
    <Container maxWidth={false} sx={styles.page}>
      <Box component='header' sx={styles.header}>
        <Box sx={styles.logo}>
          <TroubleshootIcon color='primary' />
          <Typography aria-label='Deadem Explorer - Deadlock, Dota 2 and Counter-Strike 2 Demo Parser Libraries' component='h1' sx={styles.title}>
            Deadem Explorer
          </Typography>
        </Box>

        <HeaderActions version={packageJson.version} />
      </Box>

      <Box component='main' sx={styles.main}>
        <Parser />
      </Box>
    </Container>
  );
}
