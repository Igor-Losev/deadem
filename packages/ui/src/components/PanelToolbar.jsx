import { Box } from '@mui/material';

import * as styles from './PanelToolbar.styles';

export default function PanelToolbar({ children, wrap = false }) {
  return (
    <Box sx={wrap ? styles.wrappingToolbar : styles.toolbar}>
      {children}
    </Box>
  );
}
