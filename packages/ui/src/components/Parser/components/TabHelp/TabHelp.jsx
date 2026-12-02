import { HelpOutline as HelpOutlineIcon } from '@mui/icons-material';
import { Box, Popover, Typography } from '@mui/material';
import { Fragment, useState } from 'react';

import ActionButton from './../ActionButton';

import { TAB_LABELS } from './../../tabLabels';
import { BORDER_COLORS, BORDER_RADIUS_PX, FONT_MONO, FONT_SIZE, ICON_SIZE, LINK_BUTTON_SX, SURFACE_COLORS, TEXT_COLORS } from './../../theme';

const STATE_TAB_KEYS = [ 'entities', 'stringtables', 'usercommands' ];

const ANCHOR_ORIGIN = { horizontal: 'right', vertical: 'bottom' };
const TRANSFORM_ORIGIN = { horizontal: 'right', vertical: 'top' };
const POPOVER_SLOT_PROPS = {
  paper: {
    sx: {
      backgroundColor: SURFACE_COLORS.raised,
      border: `1px solid ${BORDER_COLORS.strong}`,
      borderRadius: `${BORDER_RADIUS_PX.large}px`,
      maxWidth: 'min(440px, calc(100vw - 32px))',
      mt: 0.5,
      px: 2,
      py: 1.5
    }
  }
};
const TITLE_SX = { color: 'text.primary', fontSize: FONT_SIZE.md, fontWeight: 600, mb: 0.75 };
const TEXT_SX = { color: 'text.secondary', fontSize: FONT_SIZE.sm, lineHeight: 1.65 };
const CODE_STYLE = { color: TEXT_COLORS.primary, fontFamily: FONT_MONO };
const CODE_LINK_SX = { ...LINK_BUTTON_SX, fontFamily: FONT_MONO };

function getNoteText(tabKey, tabKeys, code, packets, tab, stateTabs) {
  const hasUserCommands = tabKeys.includes('usercommands');

  switch (tabKey) {
    case 'summary':
      return (
        <>
          A match overview read from {tab('entities')}: names and stats are fields of the player controllers, such as {code('m_iszPlayerName')}.
          It updates live during playback.
        </>
      );
    case 'info':
      return (
        <>
          Facts about the recording: the file header ({code('DEM_FileHeader')}) and the server settings ({code('svc_ServerInfo')}).
          Parser State counts what the parser holds now: classes from {code('DEM_ClassInfo')}, serializers from {code('DEM_SendTables')}, plus the live {tab('entities')} and {tab('stringtables')}.
        </>
      );
    case 'packets':
      return (
        <>
          A demo is a sequence of packets. Each {code('DEM_Packet')} holds one recorded tick, a step of the game simulation, as a list of messages.
          The engine builds lasting state from some of them: {stateTabs}. It does not keep the rest: damage, chat, sounds and so on.
          Click a row to see what a packet carries.
        </>
      );
    case 'entities':
      return (
        <>
          Entities are the game objects: players, units, projectiles, the game rules. Each one is a set of fields.
          Every tick carries one {packets('svc_PacketEntities')} message with the changes; each {packets('DEM_FullPacket')} carries a snapshot.
        </>
      );
    case 'stringtables':
      return (
        <>
          Shared lookup tables, such as player info ({code('userinfo')}) and entity baselines ({code('instancebaseline')}).
          {' '}{code('svc_CreateStringTable')} creates them before the first tick, {packets('svc_UpdateStringTable')} updates them during the match;
          {' '}{code('DEM_StringTables')} and {packets('DEM_FullPacket')} carry snapshots.
        </>
      );
    case 'usercommands':
      return (
        <>
          What each player did on a tick: buttons, view angles, movement.
          Commands arrive in {packets('svc_UserCmds')}, mostly as changes to the player&apos;s previous command;
          full packets may add a complete copy ({code('svc_UserCmdKeyframe')}).
        </>
      );
    case 'diff':
      return (
        <>
          What the last step or seek changed: {tab('entities')} from {packets('svc_PacketEntities')}, {tab('stringtables')} from {packets('svc_UpdateStringTable')}
          {hasUserCommands && <>, {tab('usercommands')} from {packets('svc_UserCmds')}</>}.
          Changes are captured only while Diff or Entities is open.
        </>
      );
    default:
      return null;
  }
}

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

  const stateTabs = STATE_TAB_KEYS.filter((key) => tabKeys.includes(key)).map((key, position) => (
    <Fragment key={key}>
      {position > 0 && ', '}
      {tab(key)}
    </Fragment>
  ));

  const text = getNoteText(tabKey, tabKeys, code, packets, tab, stateTabs);

  if (text === null) {
    return null;
  }

  return (
    <>
      <ActionButton active={anchor !== null} icon={HelpOutlineIcon} iconSize={ICON_SIZE.lg} onClick={(event) => setAnchor(event.currentTarget)} title='What is this tab?' />

      <Popover anchorEl={anchor} anchorOrigin={ANCHOR_ORIGIN} onClose={close} open={anchor !== null} slotProps={POPOVER_SLOT_PROPS} transformOrigin={TRANSFORM_ORIGIN}>
        <Typography sx={TITLE_SX}>{TAB_LABELS[tabKey]}</Typography>
        <Typography component='div' sx={TEXT_SX}>{text}</Typography>
      </Popover>
    </>
  );
}
