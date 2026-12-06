import { Box, Tab, Tabs } from '@mui/material';

import { FONT_SIZE, ICON_SIZE } from '../theme/tokens';

export default function Navigation({ actions = null, active, dense = false, fullWidth = false, onChange, tabs }) {
  return (
    <Box sx={styles.navigation}>
      <Tabs allowScrollButtonsMobile onChange={onChange} scrollButtons='auto' sx={dense ? styles.denseTabs : styles.tabs} value={active} variant={fullWidth ? 'fullWidth' : 'scrollable'}>
        {tabs.map(({ icon, key, label }, index) => (
          <Tab
            icon={icon}
            iconPosition='start'
            id={key}
            key={key}
            label={label}
            sx={dense ? styles.denseTab : styles.tab}
            value={index}
          />
        ))}
      </Tabs>
      {actions}
    </Box>
  );
}

const baseTabs = { flex: 'auto', minHeight: 50, minWidth: 0 };

const styles = {
  navigation: { alignItems: 'center', borderBottom: 1, borderColor: 'divider', display: 'flex', gap: 1 },
  tabs: baseTabs,
  denseTabs: { ...baseTabs, minHeight: 40 },

  tab: {
    fontSize: FONT_SIZE.md,
    minHeight: 50,
    '& .MuiTab-iconWrapper': { fontSize: ICON_SIZE.md },
    '@media (max-width: 1440px)': { minWidth: 0, '& .MuiTab-iconWrapper': { display: 'none' } }
  },

  denseTab: { fontSize: FONT_SIZE.md, minHeight: 40, py: 0 }
};
