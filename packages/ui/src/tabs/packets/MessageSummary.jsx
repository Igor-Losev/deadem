import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import { Box, IconButton } from '@mui/material';
import { Fragment } from 'react';

import * as shared from '../../theme/shared.styles';
import { COLORS, FONT_MONO, FONT_SIZE } from '../../theme/tokens';

const VISIBLE_COUNT = 3;

/**
 * Messages that match the filter go first.
 */
export default function MessageSummary({ expanded, messages, query }) {
  if (messages.length === 0) {
    return <span style={shared.value.empty}>—</span>;
  }

  const matches = query.getIsEmpty() ? [ ] : messages.filter(({ code }) => query.includes(code));
  const visible = [ ...new Set([ ...matches, ...messages ]) ].slice(0, VISIBLE_COUNT);
  const hiddenCount = messages.length - visible.length;

  return (
    <Box sx={styles.summary}>
      <IconButton aria-expanded={expanded} aria-label={expanded ? 'Collapse messages' : 'Expand messages'} sx={styles.expandButton}>
        <KeyboardArrowRightIcon fontSize='small' />
      </IconButton>
      <Box component='span' sx={shared.ellipsis} title={messages.map(({ code, count }) => count > 1 ? `${code} ×${count}` : code).join('\n')}>
        {visible.map((message, position) => (
          <Fragment key={message.code}>
            {position > 0 && <span style={shared.value.empty}> · </span>}
            <span style={matches.includes(message) ? styles.match : undefined}>{message.code}</span>
            {message.count > 1 && <span style={shared.value.number}> ×{message.count}</span>}
          </Fragment>
        ))}
      </Box>
      {hiddenCount > 0 && <span style={shared.badge}>+{hiddenCount}</span>}
    </Box>
  );
}

const styles = {
  summary: { alignItems: 'center', display: 'flex', fontFamily: FONT_MONO, fontSize: FONT_SIZE.sm, gap: 0.75 },
  match: { color: COLORS.accent },

  expandButton: {
    flexShrink: 0,
    ml: -0.5,
    padding: '2px',
    transition: 'transform 150ms',
    '&[aria-expanded="true"]': { transform: 'rotate(90deg)' }
  }
};
