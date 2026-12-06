import * as shared from '../shared.styles';

export const card = { ...shared.popup, width: 'min(400px, calc(100vw - 32px))' };
export const body = { display: 'flex', flexDirection: 'column', gap: 1.5, p: 1.5 };
export const file = { alignItems: 'center', display: 'flex', gap: 1 };
export const fileName = { ...shared.ellipsis, color: 'text.primary', flex: 1 };
