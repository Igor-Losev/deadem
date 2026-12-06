import * as shared from '../../shared.styles';
import { TEXT_COLORS } from '../../theme';

const COLUMN_MIN_LENGTH = 6;
const COLUMN_MAX_LENGTH = 64;

const getWidth = (textLength) => `${Math.min(Math.max(textLength, COLUMN_MIN_LENGTH), COLUMN_MAX_LENGTH) + 1}ch`;

const column = { ...shared.ellipsis, minWidth: `${COLUMN_MIN_LENGTH}ch` };

export const slot = { color: TEXT_COLORS.tertiary, flexShrink: 0, width: 44 };
export const getKey = (textLength) => ({ ...column, flex: `0 1 ${getWidth(textLength)}` });
export const getValue = (textLength) => ({ ...column, flex: `1 1 ${getWidth(textLength)}` });
