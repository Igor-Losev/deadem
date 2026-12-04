import { deepPurple, green, orange, red } from '@mui/material/colors';

import * as shared from '../../shared.styles';
import { BORDER_RADIUS_PX, COLORS, FONT_MONO, FONT_SIZE, TEXT_COLORS } from '../../theme';

export const OPERATION_COLORS = {
  CREATE: green.A200,
  UPDATE: deepPurple.A100,
  DELETE: red.A200,
  CLEAR: red.A200,
  LEAVE: orange[300],
  KEYFRAME: green.A200,
  DELTA: deepPurple.A100
};

export const list = { flex: 1, minHeight: 0, overflow: 'auto', padding: '8px 12px' };
export const block = { marginBottom: 10 };
export const head = { alignItems: 'center', display: 'flex', gap: 8, marginBottom: 2 };

export const getChip = (operation) => ({
  backgroundColor: `${OPERATION_COLORS[operation]}16`,
  border: `1px solid ${OPERATION_COLORS[operation]}35`,
  borderRadius: BORDER_RADIUS_PX.small,
  color: OPERATION_COLORS[operation],
  flexShrink: 0,
  fontSize: FONT_SIZE.xs,
  fontWeight: 700,
  lineHeight: '20px',
  minWidth: 52,
  padding: '0 7px',
  textAlign: 'center'
});

export const className = { color: COLORS.entityClass, fontSize: FONT_SIZE.sm };
export const index = { color: TEXT_COLORS.tertiary, fontSize: FONT_SIZE.sm };
export const field = { display: 'flex', fontFamily: FONT_MONO, fontSize: FONT_SIZE.sm, lineHeight: 1.6, paddingLeft: 16, whiteSpace: 'nowrap' };
export const name = { color: TEXT_COLORS.secondary, flexShrink: 0, paddingRight: 6 };
export const type = { ...shared.typeBadge, marginLeft: 3 };
