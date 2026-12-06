import * as shared from '../shared.styles';
import { FONT_SIZE, TEAM_COLORS } from '../theme';

export const score = { alignItems: 'center', borderBottom: 1, borderColor: 'divider', display: 'flex', gap: 2, height: 32, minWidth: 0, px: 2 };

export const map = {
  ...shared.ellipsis,
  color: 'text.secondary',
  flex: '0 1 160px',
  fontSize: FONT_SIZE.sm,
  letterSpacing: '0.05em',
  minWidth: 48,
  textAlign: 'center',
  textTransform: 'uppercase'
};

export const team = { alignItems: 'baseline', display: 'flex', flex: 1, gap: 1, justifyContent: 'flex-end', minWidth: 0, overflow: 'hidden' };
export const mirroredTeam = { ...team, flexDirection: 'row-reverse' };
export const name = { ...shared.ellipsis, color: 'text.secondary', fontSize: FONT_SIZE.sm };

export const getScore = (number) => ({
  color: TEAM_COLORS[number],
  flexShrink: 0,
  fontSize: FONT_SIZE.lg,
  fontVariantNumeric: 'tabular-nums',
  fontWeight: 700
});
