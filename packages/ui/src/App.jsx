import FolderIcon from '@mui/icons-material/Folder';
import TroubleshootIcon from '@mui/icons-material/Troubleshoot';
import { Box, Container, Typography } from '@mui/material';
import { useEffect, useState } from 'react';

import HeaderActions from './components/Header/HeaderActions';
import Library from './components/Library/Library';
import Navigation from './components/Navigation/Navigation';
import Parser from './components/Parser/Parser';

import { COLORS, ICON_SIZE } from './components/Parser/theme';
import { getLibraryByKey, loadLibraryModule } from './libraries';

import packageJson from './../package.json';

const TAB_SX = { fontSize: '1rem', minHeight: '50px', '& .MuiTab-iconWrapper': { fontSize: ICON_SIZE.lg } };

function App() {
  const [tabIndex, setTabIndex] = useState(0);
  const [libraryKey, setLibraryKey] = useState('');
  const [openRequest, setOpenRequest] = useState(null);

  const activeLibrary = getLibraryByKey(libraryKey);

  const handleTabChanged = (event, newValue) => setTabIndex(newValue);
  const handleLibraryChanged = (event) => setLibraryKey(event.target.value);

  const handleDemoOpened = (gameCode, url, name) => {
    setLibraryKey(gameCode);
    setOpenRequest({ name, url });
    setTabIndex(0);
  };

  useEffect(() => {
    if (activeLibrary) {
      loadLibraryModule(activeLibrary);
    }
  }, [activeLibrary]);

  const tabs = [
    {
      key: 'parser',
      component: <Parser isVisible={tabIndex === 0} library={activeLibrary} onLibraryChange={handleLibraryChanged} openRequest={openRequest} />,
      props: { icon: <TroubleshootIcon />, label: 'Parser', sx: TAB_SX }
    },
    {
      key: 'library',
      component: <Library onDemoOpen={handleDemoOpened} />,
      props: { icon: <FolderIcon />, label: 'Library', sx: TAB_SX }
    }
  ];

  return (
    <Container
      maxWidth={false}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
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

        <Box component='nav'>
          <Navigation active={tabIndex} onChange={handleTabChanged} tabs={tabs} tabsProps={{ centered: true }} />
        </Box>

        <HeaderActions version={packageJson.version} />
      </Box>

      <Box component='main' display='flex' flex={1} flexDirection='column' minHeight={0}>
        {tabs.map((tab, index) => (
          <Box
            key={tab.key}
            sx={{
              backgroundColor: 'transparent',
              display: tabIndex === index ? 'flex' : 'none',
              flex: 1,
              flexDirection: 'column',
              minHeight: 0,
              paddingY: 2
            }}
          >
            {tab.component}
          </Box>
        ))}
      </Box>
    </Container>
  );
}

export default App;
