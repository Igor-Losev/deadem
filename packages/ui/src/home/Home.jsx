import FolderIcon from '@mui/icons-material/Folder';
import { Box, Button, Link, Typography } from '@mui/material';
import { useState } from 'react';

import * as shared from '../theme/shared.styles';
import { FONT_SIZE } from '../theme/tokens';

import LibraryModal from './LibraryModal';
import UploadForm from './UploadForm';

const DOCUMENTATION_URL = 'https://github.com/Igor-Losev/deadem/blob/main/packages/engine/README.md';

export default function Home({ onDemoOpen, onFileOpen }) {
  const [ libraryOpened, setLibraryOpened ] = useState(false);

  return (
    <>
      <Box sx={styles.start}>
        <Typography component='h2' sx={styles.title}>
          Source 2 Demo Inspector <Box component='span' sx={styles.games}>(Deadlock, Dota 2, CS2)</Box>
        </Typography>
        <UploadForm onFileOpen={onFileOpen} />
        <Typography color='text.tertiary' variant='body2'>or</Typography>
        <Button color='inherit' onClick={() => setLibraryOpened(true)} startIcon={<FolderIcon />} sx={shared.toolbarButton}>
          Choose from Library
        </Button>

        <Typography component='footer' sx={styles.footer}>
          Deadem is a set of open-source JavaScript libraries: demo parsers and replay players.
          Your files are not uploaded. Not affiliated with Valve. <Link color='inherit' href={DOCUMENTATION_URL} target='_blank'>Documentation</Link>
        </Typography>
      </Box>

      <LibraryModal onClose={() => setLibraryOpened(false)} onDemoOpen={onDemoOpen} open={libraryOpened} />
    </>
  );
}

const styles = {
  start: { ...shared.screenCenter, flexDirection: 'column', gap: 1.5 },
  title: { fontSize: '1.1rem', fontWeight: 500, mb: 0.5 },
  games: { color: 'text.secondary', fontWeight: 400 },
  footer: { bottom: 16, color: 'text.tertiary', fontSize: FONT_SIZE.sm, position: 'absolute', textAlign: 'center' }
};
