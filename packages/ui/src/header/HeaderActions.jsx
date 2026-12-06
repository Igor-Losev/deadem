import GitHubIcon from '@mui/icons-material/GitHub';
import { Box, IconButton, Link } from '@mui/material';
import { useState } from 'react';

import { FONT_SIZE } from '../theme/tokens';

import Dancer from './Dancer';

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

const styles = {
  actions: { alignItems: 'center', display: 'flex', flex: 1, gap: 1, justifyContent: 'flex-end' },

  version: {
    color: 'text.secondary',
    fontSize: FONT_SIZE.lg,
    transition: 'color 120ms ease',
    whiteSpace: 'nowrap',
    '&:hover': { color: 'text.primary' }
  },

  repository: {
    height: 36,
    width: 36,
    '& svg': { transition: 'color 120ms ease' },
    '&:hover svg, &:focus-visible svg': { color: 'text.primary' }
  }
};
