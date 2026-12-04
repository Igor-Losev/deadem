import { Box, Tab, Tabs } from '@mui/material';

import * as styles from './Navigation.styles';

export default function Navigation({ actions = null, active, dense = false, onChange, tabs, variant = 'scrollable' }) {
  return (
    <Box sx={styles.navigation}>
      <Tabs allowScrollButtonsMobile onChange={onChange} scrollButtons='auto' sx={dense ? styles.denseTabs : styles.tabs} value={active} variant={variant}>
        {tabs.map(({ icon, key, label }, index) => (
          <Tab
            aria-controls={`tabpanel-${index}`}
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
