import { BORDER_COLORS, COLORS, FONT_SIZE, TEXT_COLORS } from '../../theme';

export const row = {
  alignItems: 'center',
  display: 'flex',
  fontSize: FONT_SIZE.md,
  gap: 6,
  lineHeight: '24px',
  padding: '3px 8px',
  userSelect: 'none'
};

export const chevron = {
  fill: 'none',
  flexShrink: 0,
  stroke: TEXT_COLORS.tertiary,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  strokeWidth: 1.5,
  transition: 'transform 0.15s'
};

export const openChevron = { ...chevron, transform: 'rotate(90deg)' };
export const className = { color: COLORS.entityClass, fontWeight: 600 };
export const classId = { color: TEXT_COLORS.tertiary, fontSize: FONT_SIZE.sm };
export const entities = { borderLeft: `1px dashed ${BORDER_COLORS.strong}`, marginLeft: 15 };
export const entityRow = { ...row, paddingLeft: 16 };
export const dot = { backgroundColor: BORDER_COLORS.strong, borderRadius: '50%', flexShrink: 0, height: 7, width: 7 };
export const activeDot = { ...dot, backgroundColor: COLORS.success };
export const label = { color: TEXT_COLORS.tertiary };
export const value = { color: TEXT_COLORS.secondary };
