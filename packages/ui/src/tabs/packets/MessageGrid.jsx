import { Box, Typography } from '@mui/material';

import { MESSAGE_TARGET_TABS } from '../messageTargets';
import { TAB_LABELS } from '../tabLabels';

import * as styles from './MessageGrid.styles';

function TargetLink({ hasDiff, onDiffOpen, onTabOpen, target }) {
  return (
    <Box
      component='button'
      onClick={() => hasDiff ? onDiffOpen(target) : onTabOpen(target)}
      sx={styles.targetLink}
      title={hasDiff ? `Show what changed in ${TAB_LABELS[target]} at this tick` : `The engine builds ${TAB_LABELS[target]} from this message`}
      type='button'
    >
      → {TAB_LABELS[hasDiff ? 'diff' : target]}
    </Box>
  );
}

export default function MessageGrid({ hasDiff, messages, onDiffOpen, onTabOpen }) {
  return (
    <Box sx={styles.getGrid(messages.length)}>
      {messages.map(({ code, count }) => (
        <Box key={code} sx={styles.message}>
          <Typography sx={styles.count}>{count.toLocaleString('en-US')}</Typography>
          <Typography noWrap sx={styles.code} title={code}>{code}</Typography>
          {code in MESSAGE_TARGET_TABS && <TargetLink hasDiff={hasDiff} onDiffOpen={onDiffOpen} onTabOpen={onTabOpen} target={MESSAGE_TARGET_TABS[code]} />}
        </Box>
      ))}
    </Box>
  );
}
