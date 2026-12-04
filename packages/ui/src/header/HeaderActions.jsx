import GitHubIcon from '@mui/icons-material/GitHub';
import { Box, IconButton, Link } from '@mui/material';
import { useState } from 'react';

import Dancer from './Dancer';
import * as styles from './HeaderActions.styles';

const REPO_URL = 'https://github.com/Igor-Losev/deadem';
const RELEASES_URL = `${REPO_URL}/releases`;

export default function HeaderActions({ version }) {
  const [ active, setActive ] = useState(false);

  const activate = () => setActive(true);
  const deactivate = () => setActive(false);

  return (
    <Box sx={styles.actions}>
      <Dancer active={active} />
      <Link
        href={RELEASES_URL}
        onBlur={deactivate}
        onFocus={activate}
        onMouseEnter={activate}
        onMouseLeave={deactivate}
        sx={styles.version}
        target='_blank'
        underline='none'
      >
        v{version}
      </Link>
      <IconButton
        aria-label='GitHub repository'
        href={REPO_URL}
        onBlur={deactivate}
        onFocus={activate}
        onMouseEnter={activate}
        onMouseLeave={deactivate}
        size='small'
        sx={styles.repository}
        target='_blank'
      >
        <GitHubIcon />
      </IconButton>
    </Box>
  );
}
