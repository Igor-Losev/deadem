import { TEXT_COLORS } from '../../theme';

import { field, getChip, head } from './diff.styles';

export * from './diff.styles';

export const getEntryChip = (operation) => ({ ...getChip(operation), alignSelf: 'center', lineHeight: '16px', marginRight: 6, minWidth: 0, padding: '0 5px' });
export const keyRow = { ...field, paddingLeft: 32 };
export const slot = { color: TEXT_COLORS.tertiary };
export const tableHead = { ...head, marginBottom: 6 };
