import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import { Box, Popover } from '@mui/material';
import { useState } from 'react';

import ActionButton from '../components/ActionButton';
import PopupHeader from '../components/PopupHeader';
import * as shared from '../shared.styles';

import { HELP_TEXTS } from './helpTexts';
import * as styles from './TabHelp.styles';
import { TAB_LABELS } from './tabLabels';

export default function TabHelp({ onPacketsFilter, onTabOpen, tabKey, tabKeys }) {
  const [anchor, setAnchor] = useState(null);

  const close = () => setAnchor(null);

  const code = (value) => <span style={styles.code}>{value}</span>;

  const packets = (value) => (
    <Box
      component='button'
      onClick={() => {
        close();
        onPacketsFilter(value);
      }}
      sx={styles.codeLink}
      title={`Show packets with ${value}`}
      type='button'
    >
      {value}
    </Box>
  );

  const tab = (key) => (
    <Box
      component='button'
      onClick={() => {
        close();
        onTabOpen(key);
      }}
      sx={shared.linkButton}
      title={`Open ${TAB_LABELS[key]}`}
      type='button'
    >
      {TAB_LABELS[key]}
    </Box>
  );

  const helpText = HELP_TEXTS[tabKey]({ code, hasUserCommands: tabKeys.includes('usercommands'), packets, tab });

  return (
    <>
      <ActionButton active={anchor !== null} icon={HelpOutlineIcon} iconSize='lg' onClick={(event) => setAnchor(event.currentTarget)} title='What is this tab?' />

      <Popover
        anchorEl={anchor}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        onClose={close}
        open={anchor !== null}
        slotProps={{ paper: { sx: styles.panel } }}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
      >
        <PopupHeader onClose={close} title={TAB_LABELS[tabKey]} />
        <Box sx={styles.text}>{helpText}</Box>
      </Popover>
    </>
  );
}
