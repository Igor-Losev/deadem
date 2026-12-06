import * as shared from '../../shared.styles';
import { COLORS, FONT_MONO, FONT_SIZE } from '../../theme';

const ROWS_PER_COLUMN = 8;
const MAX_COLUMNS = 4;

export const getGrid = (messageCount) => {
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
};

export const message = { alignItems: 'baseline', display: 'flex', gap: 1.25, minWidth: 0 };
export const code = { color: 'text.primary', fontFamily: FONT_MONO, fontSize: FONT_SIZE.sm };
export const count = { ...code, color: COLORS.jsonNumber, flexShrink: 0, minWidth: '3ch', textAlign: 'right' };
export const targetLink = { ...shared.linkButton, flexShrink: 0, fontSize: FONT_SIZE.xs };
