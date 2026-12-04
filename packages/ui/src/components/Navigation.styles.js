import { FONT_SIZE, ICON_SIZE } from '../theme';

export const navigation = { alignItems: 'center', borderBottom: 1, borderColor: 'divider', display: 'flex', gap: 1 };
export const tabs = { flex: 'auto', minHeight: 50, minWidth: 0 };
export const denseTabs = { ...tabs, minHeight: 40 };

export const tab = {
  fontSize: FONT_SIZE.md,
  minHeight: 50,
  '& .MuiTab-iconWrapper': { fontSize: ICON_SIZE.md },
  '@media (max-width: 1440px)': { minWidth: 0, '& .MuiTab-iconWrapper': { display: 'none' } }
};

export const denseTab = { fontSize: FONT_SIZE.md, minHeight: 40, py: 0 };
