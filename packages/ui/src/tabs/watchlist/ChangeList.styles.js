import * as shared from '../../shared.styles';
import { FONT_SIZE, TEXT_COLORS } from '../../theme';

export const tick = { flexShrink: 0, width: 64 };
export const time = { flexShrink: 0, width: 48 };
export const tickValue = { ...tick, color: TEXT_COLORS.secondary };
export const timeValue = { ...time, color: TEXT_COLORS.tertiary };
export const change = { ...shared.ellipsis, flex: 1 };
export const status = { color: TEXT_COLORS.tertiary, fontSize: FONT_SIZE.sm };
