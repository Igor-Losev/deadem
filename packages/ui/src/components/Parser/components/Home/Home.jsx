import FolderIcon from '@mui/icons-material/Folder';
import { Box, Button, Link, Typography } from '@mui/material';
import { useState } from 'react';

import LibraryModal from './../../../Library/LibraryModal';

import UploadForm from './../UploadForm/UploadForm';

import { FONT_SIZE, SCREEN_CENTER_SX, TOOLBAR_BUTTON_SX } from './../../theme';

const DOCUMENTATION_URL = 'https://github.com/Igor-Losev/deadem/blob/main/README.md';

const START_SX = { ...SCREEN_CENTER_SX, flexDirection: 'column', gap: 1.5 };

export default function Home({ fileInputRef, onDemoOpen, onFileChange }) {
  const [ libraryOpened, setLibraryOpened ] = useState(false);

  return (
    <>
      <Box sx={START_SX}>
        <Typography component='h2' fontSize='1.1rem' fontWeight={500} mb={0.5}>
          Source 2 demo inspector <Box color='text.secondary' component='span' fontWeight={400}>(Deadlock, Dota 2, CS2)</Box>
        </Typography>
        <UploadForm onFileChange={onFileChange} ref={fileInputRef} />
        <Typography color='text.tertiary' variant='body2'>or</Typography>
        <Button color='inherit' onClick={() => setLibraryOpened(true)} startIcon={<FolderIcon />} sx={TOOLBAR_BUTTON_SX}>
          Choose from Library
        </Button>

        <Typography bottom={16} color='text.tertiary' component='footer' fontSize={FONT_SIZE.sm} position='absolute' textAlign='center'>
          Deadem is a set of open-source JavaScript libraries: demo parsers and replay players for Deadlock, Dota 2 and Counter-Strike 2 (CS2).
          Your files are not uploaded. Not affiliated with Valve. <Link color='inherit' href={DOCUMENTATION_URL} target='_blank'>Documentation</Link>
        </Typography>
      </Box>

      <LibraryModal onClose={() => setLibraryOpened(false)} onDemoOpen={onDemoOpen} open={libraryOpened} />
    </>
  );
}
