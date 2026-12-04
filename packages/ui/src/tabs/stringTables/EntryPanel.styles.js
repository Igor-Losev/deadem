import * as shared from '../../shared.styles';
import { TEXT_COLORS } from '../../theme';

export const slot = { color: TEXT_COLORS.tertiary, flexShrink: 0, width: 44 };
export const getKey = (chars, minChars) => ({ ...shared.ellipsis, flex: `0 1 ${chars}ch`, minWidth: `${minChars}ch` });
export const getValue = (chars, minChars) => ({ ...shared.ellipsis, flex: `1 1 ${chars}ch`, minWidth: `${minChars}ch` });
