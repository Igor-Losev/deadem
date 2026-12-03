import { Box } from '@mui/material';

import { TEAM_COLORS } from '../../theme';

const DOT_SX = { borderRadius: '50%', display: 'inline-block', flexShrink: 0, height: 8, mr: 1, width: 8 };

export default function TeamDot({ team }) {
  return <Box component='span' sx={{ ...DOT_SX, backgroundColor: TEAM_COLORS[team] }} />;
}
