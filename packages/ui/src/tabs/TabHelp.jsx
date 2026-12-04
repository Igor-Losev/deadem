import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import { Box, Popover } from '@mui/material';
import { useState } from 'react';

import ActionButton from '../components/ActionButton';
import PopupHeader from '../components/PopupHeader';
import { FONT_MONO, ICON_SIZE, LINK_BUTTON_SX, POPUP_SX, TEXT_COLORS } from '../theme';

import { HELP_TEXTS } from './helpTexts';
import { TAB_LABELS } from './tabLabels';

const ANCHOR_ORIGIN = { horizontal: 'right', vertical: 'bottom' };
const TRANSFORM_ORIGIN = { horizontal: 'right', vertical: 'top' };
const PANEL_SX = { ...POPUP_SX, mt: 0.5, width: 'min(480px, calc(100vw - 32px))' };
const TEXT_SX = {
  display: 'flex',
  flexDirection: 'column',
  gap: 1,
  lineHeight: 1.5,
  p: 1.5,
  '& p, & ul': { m: 0 },
  '& ul': { pl: 2.5 },
  '& li + li': { mt: 0.5 },
  '& strong': { color: 'text.primary', fontWeight: 600 }
};
const POPOVER_SLOT_PROPS = { paper: { sx: PANEL_SX } };
const CODE_STYLE = { color: TEXT_COLORS.primary, fontFamily: FONT_MONO };
const CODE_LINK_SX = { ...LINK_BUTTON_SX, fontFamily: FONT_MONO };

export default function TabHelp({ onPacketsFilter, onTabOpen, tabKey, tabKeys }) {
  const [anchor, setAnchor] = useState(null);

  const close = () => setAnchor(null);

  const code = (value) => <span style={CODE_STYLE}>{value}</span>;

  const packets = (value) => (
    <Box
      component='button'
      onClick={() => {
        close();
        onPacketsFilter(value);
      }}
      sx={CODE_LINK_SX}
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
      sx={LINK_BUTTON_SX}
      title={`Open ${TAB_LABELS[key]}`}
      type='button'
    >
      {TAB_LABELS[key]}
    </Box>
  );

  const helpText = HELP_TEXTS[tabKey]({ code, hasUserCommands: tabKeys.includes('usercommands'), packets, tab });

  return (
    <>
      <ActionButton active={anchor !== null} icon={HelpOutlineIcon} iconSize={ICON_SIZE.lg} onClick={(event) => setAnchor(event.currentTarget)} title='What is this tab?' />

      <Popover anchorEl={anchor} anchorOrigin={ANCHOR_ORIGIN} onClose={close} open={anchor !== null} slotProps={POPOVER_SLOT_PROPS} transformOrigin={TRANSFORM_ORIGIN}>
        <PopupHeader onClose={close} title={TAB_LABELS[tabKey]} />
        <Box sx={TEXT_SX}>{helpText}</Box>
      </Popover>
    </>
  );
}
