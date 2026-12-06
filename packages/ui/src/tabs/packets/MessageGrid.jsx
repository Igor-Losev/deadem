import { Box, Typography } from '@mui/material';

import * as shared from '../../theme/shared.styles';
import { COLORS, FONT_MONO, FONT_SIZE } from '../../theme/tokens';
import { TAB_LABELS } from '../tabs';

import { MESSAGE_TARGET_TABS } from './packets';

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

const ROWS_PER_COLUMN = 8;
const MAX_COLUMNS = 4;
const baseCode = { color: 'text.primary', fontFamily: FONT_MONO, fontSize: FONT_SIZE.sm };

const styles = {
  getGrid: (messageCount) => {
    const columns = Math.min(MAX_COLUMNS, Math.ceil(messageCount / ROWS_PER_COLUMN));
    const rows = Math.ceil(messageCount / columns);

    return {
      columnGap: 5,
      display: 'grid',
      gridAutoFlow: { md: 'column' },
      gridTemplateColumns: { xs: 'minmax(0, max-content)', md: `repeat(${columns}, minmax(0, max-content))` },
      gridTemplateRows: { md: `repeat(${rows}, auto)` },
      rowGap: 0.25
    };
  },

  message: { alignItems: 'baseline', display: 'flex', gap: 1.25, minWidth: 0 },
  code: baseCode,
  count: { ...baseCode, color: COLORS.jsonNumber, flexShrink: 0, minWidth: '3ch', textAlign: 'right' },
  targetLink: { ...shared.linkButton, flexShrink: 0, fontSize: FONT_SIZE.xs }
};
