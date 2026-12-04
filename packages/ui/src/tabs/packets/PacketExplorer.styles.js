import * as shared from '../../shared.styles';
import { COLORS, FONT_MONO, FONT_SIZE, SURFACE_COLORS } from '../../theme';

const BREAKDOWN_ROWS_PER_COLUMN = 8;
const BREAKDOWN_MAX_COLUMNS = 4;

const code = { fontFamily: FONT_MONO, fontSize: FONT_SIZE.sm };

export const row = { cursor: 'pointer', '&.expanded > td': { borderBottom: 'unset' } };
export const inspectButton = { padding: '3px' };
export const packetJson = { overflowWrap: 'anywhere', whiteSpace: 'pre-wrap' };

export const messagesCell = { maxWidth: 0, width: '100%' };
export const messages = { ...code, alignItems: 'center', display: 'flex', gap: 0.75 };
export const match = { color: COLORS.accent };

export const expandButton = {
  flexShrink: 0,
  ml: -0.5,
  padding: '2px',
  transition: 'transform 150ms',
  '&[aria-expanded="true"]': { transform: 'rotate(90deg)' }
};

export const breakdownCell = { backgroundColor: SURFACE_COLORS.sunken, px: 2, py: 1.25 };

export const getBreakdown = (typeCount) => {
  const columns = Math.min(BREAKDOWN_MAX_COLUMNS, Math.ceil(typeCount / BREAKDOWN_ROWS_PER_COLUMN));
  const rows = Math.ceil(typeCount / columns);

  return {
    columnGap: 5,
    display: 'grid',
    gridAutoFlow: { md: 'column' },
    gridTemplateColumns: { xs: 'minmax(0, max-content)', md: `repeat(${columns}, minmax(0, max-content))` },
    gridTemplateRows: { md: `repeat(${rows}, auto)` },
    rowGap: 0.25
  };
};

export const message = { alignItems: 'baseline', display: 'flex', gap: 1.25, minWidth: 0 };
export const messageCount = { ...code, color: COLORS.jsonNumber, flexShrink: 0, minWidth: '3ch', textAlign: 'right' };
export const messageCode = { ...code, color: 'text.primary' };
export const targetLink = { ...shared.linkButton, flexShrink: 0, fontSize: FONT_SIZE.xs };
