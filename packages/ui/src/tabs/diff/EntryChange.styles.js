import { TEXT_COLORS } from '../../theme';

import { getChip, row } from './diff.styles';

export const getEntryChip = (operation) => ({ ...getChip(operation), alignSelf: 'center', lineHeight: '16px', minWidth: 0, padding: '0 5px' });
export const fieldRow = { ...row, paddingLeft: 30 };
export const slot = { color: TEXT_COLORS.tertiary, flexShrink: 0 };
