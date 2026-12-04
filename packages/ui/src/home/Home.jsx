import FolderIcon from '@mui/icons-material/Folder';
import { Box, Button, Link, Typography } from '@mui/material';
import { useState } from 'react';

import * as shared from '../shared.styles';

import * as styles from './Home.styles';
import LibraryModal from './LibraryModal';
import UploadForm from './UploadForm';

const DOCUMENTATION_URL = 'https://github.com/Igor-Losev/deadem/blob/main/README.md';

export default function Home({ fileInputRef, onDemoOpen, onFileChange }) {
  const [ libraryOpened, setLibraryOpened ] = useState(false);

  return (
    <>
      <Box sx={styles.start}>
        <Typography component='h2' sx={styles.title}>
          Source 2 demo inspector <Box component='span' sx={styles.games}>(Deadlock, Dota 2, CS2)</Box>
        </Typography>
        <UploadForm onFileChange={onFileChange} ref={fileInputRef} />
        <Typography color='text.tertiary' variant='body2'>or</Typography>
        <Button color='inherit' onClick={() => setLibraryOpened(true)} startIcon={<FolderIcon />} sx={shared.toolbarButton}>
          Choose from Library
        </Button>

        <Typography component='footer' sx={styles.footer}>
          Deadem is a set of open-source JavaScript libraries: demo parsers and replay players for Deadlock, Dota 2 and Counter-Strike 2 (CS2).
          Your files are not uploaded. Not affiliated with Valve. <Link color='inherit' href={DOCUMENTATION_URL} target='_blank'>Documentation</Link>
        </Typography>
      </Box>

      <LibraryModal onClose={() => setLibraryOpened(false)} onDemoOpen={onDemoOpen} open={libraryOpened} />
    </>
  );
}
