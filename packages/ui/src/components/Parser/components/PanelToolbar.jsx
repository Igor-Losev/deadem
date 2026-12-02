import { Box } from '@mui/material';

import { SURFACE_COLORS } from './../theme';

const TOOLBAR_SX = {
  alignItems: 'center',
  backgroundColor: SURFACE_COLORS.header,
  borderBottom: '1px solid',
  borderColor: 'divider',
  columnGap: 1,
  display: 'flex',
  flexShrink: 0,
  minHeight: 44,
  px: 1.5,
  py: 0.5
};
const WRAPPING_TOOLBAR_SX = { ...TOOLBAR_SX, flexWrap: 'wrap', rowGap: 0.75 };

export default function PanelToolbar({ children, wrap = false }) {
  return (
    <Box sx={wrap ? WRAPPING_TOOLBAR_SX : TOOLBAR_SX}>
      {children}
    </Box>
  );
}
