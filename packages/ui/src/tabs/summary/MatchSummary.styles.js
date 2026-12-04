import { alpha } from '@mui/material/styles';

import * as shared from '../../shared.styles';
import { BORDER_COLORS, ROW_COLORS, TEAM_COLORS, TEXT_COLORS } from '../../theme';

const NO_TEAM_ROW = { background: 'transparent', border: BORDER_COLORS.strong, hover: ROW_COLORS.hover };

const TEAM_ROWS = Object.fromEntries(Object.entries(TEAM_COLORS).map(([ team, color ]) => [ team, {
  background: alpha(color, 0.08),
  border: alpha(color, 0.4),
  hover: alpha(color, 0.15)
} ]));

export const getRow = (team) => {
  const { background, border, hover } = TEAM_ROWS[team] ?? NO_TEAM_ROW;

  return {
    backgroundColor: background,
    '&:hover': { backgroundColor: hover },
    '& > :first-of-type': { borderLeft: `3px solid ${border}` }
  };
};

export const playerLink = { ...shared.entityLink, color: 'inherit', textDecorationColor: TEXT_COLORS.tertiary };
