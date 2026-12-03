import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { Box, Button, ButtonBase } from '@mui/material';

import { LIBRARIES } from '../../../../libraries';
import { BORDER_COLORS, BORDER_RADIUS_PX, COLORS, FONT_SIZE, ICON_SIZE } from '../../theme';

import PopupCard from './../PopupCard';

const GAMES_SX = { display: 'flex', flexDirection: 'column', gap: 1 };
const GAME_SX = {
  border: `1px solid ${BORDER_COLORS.strong}`,
  borderRadius: `${BORDER_RADIUS_PX.large}px`,
  color: 'text.primary',
  fontSize: FONT_SIZE.lg,
  fontWeight: 500,
  height: 44,
  justifyContent: 'space-between',
  px: 1.5,
  transition: 'background-color 120ms, border-color 120ms',
  '&:hover, &:focus-visible': { backgroundColor: COLORS.accentBackground, borderColor: COLORS.accent }
};

export default function SelectGameCard({ name, onCancel, onSelect }) {
  return (
    <PopupCard
      actions={<Button color='inherit' onClick={onCancel}>Cancel</Button>}
      description='The game could not be detected from this file.'
      fileName={name}
      title='Select the game'
    >
      <Box sx={GAMES_SX}>
        {LIBRARIES.map((library) => (
          <ButtonBase key={library.key} onClick={() => onSelect(library)} sx={GAME_SX}>
            {library.gameLabel}
            <ChevronRightIcon sx={{ color: 'text.secondary', fontSize: ICON_SIZE.md }} />
          </ButtonBase>
        ))}
      </Box>
    </PopupCard>
  );
}
