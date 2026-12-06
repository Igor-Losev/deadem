import { deepPurple, green, orange, red } from '@mui/material/colors';

import * as shared from '../../shared.styles';
import { BORDER_COLORS, BORDER_RADIUS_PX, COLORS, FONT_MONO, FONT_SIZE, TEXT_COLORS } from '../../theme';

export const OPERATION_COLORS = {
  CREATE: green.A200,
  UPDATE: deepPurple.A100,
  DELETE: red.A200,
  CLEAR: red.A200,
  LEAVE: orange[300],
  KEYFRAME: green.A200,
  DELTA: deepPurple.A100
};

export const list = { flex: 1, minHeight: 0, overflow: 'auto', padding: '4px 0 12px' };
export const head = { alignItems: 'center', display: 'flex', fontSize: FONT_SIZE.md, gap: 6, lineHeight: '24px', padding: '3px 12px' };
export const eventName = { color: COLORS.entityClass, fontWeight: 600 };
export const label = { color: TEXT_COLORS.tertiary, fontSize: FONT_SIZE.sm };
export const value = { color: TEXT_COLORS.secondary };
export const changes = { borderLeft: `1px dashed ${BORDER_COLORS.strong}`, marginBottom: 4, marginLeft: 18 };
export const row = { alignItems: 'baseline', display: 'flex', fontFamily: FONT_MONO, fontSize: FONT_SIZE.sm, gap: 6, lineHeight: '22px', padding: '2px 12px', whiteSpace: 'nowrap' };
export const key = { color: TEXT_COLORS.secondary, flexShrink: 0 };
export const change = { ...shared.ellipsis, flex: 1 };

export const getChip = (operation) => ({
  backgroundColor: `${OPERATION_COLORS[operation]}16`,
  border: `1px solid ${OPERATION_COLORS[operation]}35`,
  borderRadius: BORDER_RADIUS_PX.small,
  color: OPERATION_COLORS[operation],
  flexShrink: 0,
  fontSize: FONT_SIZE.xs,
  fontWeight: 700,
  lineHeight: '18px',
  minWidth: 52,
  padding: '0 6px',
  textAlign: 'center'
});

export const className = { color: COLORS.entityClass, fontSize: FONT_SIZE.sm };
export const index = { color: TEXT_COLORS.tertiary, fontSize: FONT_SIZE.sm };
