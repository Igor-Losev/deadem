import { Box } from '@mui/material';

import { SURFACE_COLORS } from '../theme/tokens';

export default function PanelToolbar({ children, wrap = false }) {
  return (
    <Box sx={wrap ? styles.wrappingToolbar : styles.toolbar}>
      {children}
    </Box>
  );
}

const baseToolbar = {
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

const styles = {
  toolbar: baseToolbar,

  wrappingToolbar: { ...baseToolbar, flexWrap: 'wrap', rowGap: 0.75 }
};
