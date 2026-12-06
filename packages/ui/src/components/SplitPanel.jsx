import { Box, Divider } from '@mui/material';

import PanelToolbar from './PanelToolbar';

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

const baseList = { display: 'flex', flex: 1, flexDirection: 'column', maxWidth: 540, overflow: 'hidden' };

const styles = {
  panel: { display: 'flex', minHeight: 0 },
  list: baseList,
  narrowList: { ...baseList, flex: '0 0 260px' },
  details: { display: 'flex', flex: 1, flexDirection: 'column', minWidth: 0, overflow: 'hidden' }
};
