import TroubleshootIcon from '@mui/icons-material/Troubleshoot';
import { Box, Container, Typography } from '@mui/material';
import { useEffect } from 'react';

import packageJson from '../package.json';

import HeaderActions from './header/HeaderActions';
import { LIBRARIES, loadLibraryModule } from './libraries/libraries';
import Parser from './Parser';
import { COLORS, ICON_SIZE } from './theme';

function App() {
  useEffect(() => {
    LIBRARIES.forEach((library) => loadLibraryModule(library).catch(() => { }));
  }, []);

  return (
    <Container
      maxWidth={false}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100dvh',
        overflow: 'hidden',
        width: '100%'
      }}
    >
      <Box component='header' display='flex' alignItems='center' sx={{ minHeight: '56px' }}>
        <Box alignItems='center' display='flex' flex={1} gap={1} justifyContent='flex-start'>
          <TroubleshootIcon sx={{ color: COLORS.accent, fontSize: ICON_SIZE.lg }} />
          <Typography
            aria-label='Deadem Explorer - Deadlock, Dota 2 and Counter-Strike 2 Demo Parser Libraries'
            component='h1'
            sx={{
              color: 'text.primary',
              fontSize: '1.1rem',
              fontWeight: 600,
              letterSpacing: '-0.01em',
              whiteSpace: 'nowrap'
            }}
          >
            Deadem Explorer
          </Typography>
        </Box>

        <HeaderActions version={packageJson.version} />
      </Box>

      <Box component='main' display='flex' flex={1} flexDirection='column' minHeight={0} paddingY={2}>
        <Parser />
      </Box>
    </Container>
  );
}

export default App;
