import { Box, Divider } from '@mui/material';

import PanelToolbar from '../components/PanelToolbar';

import * as styles from './SplitPanel.styles';

export default function SplitPanel({ children, list, narrow = false, toolbar }) {
  return (
    <Box sx={styles.panel}>
      <Box sx={narrow ? styles.narrowList : styles.list}>
        <PanelToolbar>{toolbar}</PanelToolbar>
        <Box flex={1} overflow='auto'>{list}</Box>
      </Box>

      <Divider flexItem orientation='vertical' />

      <Box sx={styles.details}>{children}</Box>
    </Box>
  );
}
