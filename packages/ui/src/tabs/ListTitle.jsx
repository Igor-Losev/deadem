import { Box } from '@mui/material';

import * as styles from './ListTitle.styles';

export default function ListTitle({ count, title }) {
  return (
    <>
      <Box sx={styles.title}>{title}</Box>
      <Box sx={styles.count}>{count}</Box>
    </>
  );
}
