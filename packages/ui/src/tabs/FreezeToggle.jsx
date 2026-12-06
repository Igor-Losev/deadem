import { Box, Switch, Tooltip } from '@mui/material';
import { common } from '@mui/material/colors';
import { alpha } from '@mui/material/styles';

import * as shared from '../theme/shared.styles';
import { BORDER_COLORS, BORDER_RADIUS_PX, COLORS, FONT_SIZE, ROW_COLORS, SURFACE_COLORS } from '../theme/tokens';

export default function FreezeToggle({ frozen, onToggle }) {
  return (
    <Tooltip arrow title='Disables live UI re-rendering'>
      <Box component='label' sx={frozen ? styles.activeToggle : styles.toggle}>
        Freeze UI
        <Switch checked={frozen} onChange={onToggle} size='small' sx={styles.toggleSwitch} />
      </Box>
    </Tooltip>
  );
}

const baseToggle = {
  alignItems: 'center',
  backgroundColor: SURFACE_COLORS.header,
  border: `1px solid ${BORDER_COLORS.subtle}`,
  borderRadius: `${BORDER_RADIUS_PX.small}px`,
  color: 'text.secondary',
  cursor: 'pointer',
  display: 'inline-flex',
  fontSize: FONT_SIZE.sm,
  fontWeight: 600,
  gap: 0.75,
  height: 32,
  pl: 1.25,
  pr: 0.75,
  transition: 'background-color 0.15s, border-color 0.15s, color 0.15s',
  whiteSpace: 'nowrap',
  '&:hover': { backgroundColor: ROW_COLORS.hover, borderColor: BORDER_COLORS.strong }
};

const styles = {
  toggle: baseToggle,

  activeToggle: { ...baseToggle, ...shared.active, color: COLORS.accent },

  toggleSwitch: {
    height: 24,
    p: 0,
    width: 38,
    '& .MuiSwitch-switchBase': {
      p: '3px',
      '&.Mui-checked': {
        color: common.white,
        transform: 'translateX(14px)',
        '& + .MuiSwitch-track': { backgroundColor: alpha(COLORS.accent, 0.65), opacity: 1 }
      }
    },
    '& .MuiSwitch-thumb': { boxShadow: '0 1px 4px rgba(0, 0, 0, 0.35)', height: 18, width: 18 },
    '& .MuiSwitch-track': {
      backgroundColor: alpha(common.white, 0.16),
      border: `1px solid ${BORDER_COLORS.strong}`,
      borderRadius: 12,
      boxSizing: 'border-box',
      opacity: 1
    }
  }
};
