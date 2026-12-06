import TroubleshootIcon from '@mui/icons-material/Troubleshoot';
import { Box, Container, Typography } from '@mui/material';
import { useEffect } from 'react';

import loadLibrary from '#loadLibrary';

import packageJson from '../package.json';

import { GAMES } from './games/games';
import HeaderActions from './header/HeaderActions';
import Screen from './Screen';

export default function App() {
  useEffect(() => {
    GAMES.forEach(({ code }) => loadLibrary(code).catch(() => { }));
  }, [ ]);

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
        <Screen />
      </Box>
    </Container>
  );
}

const styles = {
  page: { display: 'flex', flexDirection: 'column', height: '100dvh', overflow: 'hidden', width: '100%' },
  header: { alignItems: 'center', display: 'flex', minHeight: 56 },
  logo: { alignItems: 'center', display: 'flex', flex: 1, gap: 1 },
  title: { color: 'text.primary', fontSize: '1.1rem', fontWeight: 600, letterSpacing: '-0.01em', whiteSpace: 'nowrap' },
  main: { display: 'flex', flex: 1, flexDirection: 'column', minHeight: 0, py: 2 }
};
