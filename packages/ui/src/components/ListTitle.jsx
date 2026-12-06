import { Box } from '@mui/material';

import * as shared from '../theme/shared.styles';
import { FONT_SIZE } from '../theme/tokens';

export default function ListTitle({ count, title }) {
  return (
    <>
      <Box sx={styles.title}>{title}</Box>
      <Box sx={styles.count}>{count}</Box>
    </>
  );
}

const styles = {
  title: { ...shared.panelTitle, color: 'text.secondary', flex: 1 },
  count: { color: 'text.tertiary', fontSize: FONT_SIZE.sm }
};
