import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import { Box, Popover } from '@mui/material';
import { useState } from 'react';

import ActionButton from '../components/ActionButton';
import PopupHeader from '../components/PopupHeader';
import { PACKET_HISTORY_SIZE } from '../player/player';
import * as shared from '../theme/shared.styles';
import { FONT_MONO, TEXT_COLORS } from '../theme/tokens';

import { TAB_LABELS } from './tabs';

export default function TabHelp({ hasUserCommands, onPacketsFilter, onTabOpen, tabKey }) {
  const [ anchor, setAnchor ] = useState(null);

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

  const helpText = HELP_TEXTS[tabKey]({ code, hasUserCommands, packets, tab });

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

/**
 * Every function gets `code`, `packets` and `tab`, which render a name, a link to the matching packets and a link to a tab.
 */
const HELP_TEXTS = {
  summary: ({ code, tab }) => (
    <>
      <p>All players at the current tick. The table updates live during playback.</p>
      <p>The values are fields of entities, which you can inspect in {tab('entities')}:</p>
      <ul>
        <li>Deadlock and Counter-Strike 2 have one entity per player: {code('CCitadelPlayerController')} and {code('CCSPlayerController')}.</li>
        <li>Dota 2 has one entity for all players: {code('CDOTA_PlayerResource')}.</li>
      </ul>
      <p>Click a player name to open the entity.</p>
    </>
  ),
  packets: ({ code, hasUserCommands, packets, tab }) => (
    <>
      <p>
        A demo is a sequence of packets. Almost all of them are {code('DEM_Packet')}: one recorded tick, which is one step of the game simulation.
        Deadlock and Counter-Strike 2 record every tick, Dota 2 every second one.
        A packet is a list of messages.
      </p>
      <p>The engine builds lasting state from a few of them:</p>
      <ul>
        <li>{packets('svc_PacketEntities')} changes {tab('entities')}.</li>
        <li>{packets('svc_UpdateStringTable')} changes {tab('stringTables')}.</li>
        {hasUserCommands && <li>{packets('svc_UserCmds')} changes {tab('userCommands')}.</li>}
      </ul>
      <p>The engine does not keep the other messages, such as damage, chat and sounds. You can read them only here.</p>
      <p>The table holds the last {PACKET_HISTORY_SIZE} packets. Click a row to list its messages.</p>
    </>
  ),
  entities: ({ code, packets, tab }) => (
    <>
      <p>Entities are the objects of the game: players, units, projectiles, the game rules. Each one has a class and a set of fields, such as health or position.</p>
      <ul>
        <li>Every {code('DEM_Packet')} has one {packets('svc_PacketEntities')} message with the fields that changed on that tick.</li>
        <li>A new entity starts with the default values of its class. They are stored in {tab('stringTables')}, in {code('instancebaseline')}.</li>
        <li>Every 60 seconds a {code('DEM_FullPacket')} stores a snapshot. A seek starts from the nearest one before the target tick.</li>
      </ul>
      <p>
        A green dot marks an active entity: the server sends its updates. A gray dot means that the updates stopped.
        The entity still exists and keeps its last values.
      </p>
      <p>
        Some fields hold a handle, which is a reference to another entity. Click it to open that entity.
        Fields that changed on the current tick are highlighted.
      </p>
      <p>Click the eye to the left of a field to add it to {tab('watchlist')}.</p>
    </>
  ),
  watchlist: ({ code, tab }) => (
    <>
      <p>
        The history of chosen fields across the whole demo: every change with its tick and value.
        The tab reads the demo in the background, so the history does not depend on playback.
      </p>
      <p>To add a field, open an entity in {tab('entities')} and click the eye to the left of the field.</p>
      <p>Click a change to go to its tick. {code('∅')} means that the value no longer exists.</p>
    </>
  ),
  stringTables: ({ code, packets }) => (
    <>
      <p>
        A string table is an indexed container of entries, each with a text string and optional binary data.
        Instead of repeating strings in every packet, the server stores them once in a table and references them by index. For example:
      </p>
      <ul>
        <li>{code('userinfo')}: names and Steam IDs of the players.</li>
        <li>{code('instancebaseline')}: default field values of every entity class.</li>
        <li>{code('ActiveModifiers')}: active buffs and debuffs in Deadlock and Dota 2.</li>
      </ul>
      <p>
        {code('svc_CreateStringTable')} creates the tables before the first tick. {packets('svc_UpdateStringTable')} changes entries during the match.
      </p>
    </>
  ),
  userCommands: ({ code, packets }) => (
    <>
      <p>The input of every player at the current tick: pressed buttons, view angles and movement.</p>
      <ul>
        <li>The input arrives in {packets('svc_UserCmds')}, which almost every packet has.</li>
        <li>Most commands hold only the changes since the player&apos;s previous command. The engine merges them, so you see the complete input.</li>
        <li>The values in {code('buttonstate')} are bit masks. The tab lists the bits that are set.</li>
      </ul>
    </>
  ),
  diff: ({ hasUserCommands, packets, tab }) => (
    <>
      <p>Everything that changed between the previous tick and the current one. Step through the ticks to follow the changes.</p>
      <ul>
        <li>{tab('entities')}: entities that appeared, disappeared or changed, from {packets('svc_PacketEntities')}. An update shows the old and the new value of every changed field.</li>
        <li>{tab('stringTables')}: changed entries, from {packets('svc_UpdateStringTable')}.</li>
        {hasUserCommands && <li>{tab('userCommands')}: new input of the players, from {packets('svc_UserCmds')}.</li>}
      </ul>
      <p>
        <strong>LEAVE</strong> means that the server stopped updating an entity, but the entity still exists.
        A tick with a full snapshot has no diff.
      </p>
    </>
  ),
  info: ({ code, tab }) => (
    <>
      <p>Facts about the recording and the parser:</p>
      <ul>
        <li><strong>Recording</strong> and <strong>Build</strong>: the map, the client and the game version, from the file header ({code('DEM_FileHeader')}).</li>
        <li><strong>Server</strong>: the tick interval and the limits, from {code('svc_ServerInfo')}.</li>
        <li><strong>Parser State</strong>: what the parser holds now, such as classes, {tab('entities')} and {tab('stringTables')}.</li>
      </ul>
    </>
  )
};

const styles = {
  panel: { ...shared.popup, mt: 0.5, width: 'min(480px, calc(100vw - 32px))' },

  text: {
    display: 'flex',
    flexDirection: 'column',
    gap: 1,
    lineHeight: 1.5,
    p: 1.5,
    '& p, & ul': { m: 0 },
    '& ul': { pl: 2.5 },
    '& li + li': { mt: 0.5 },
    '& strong': { color: 'text.primary', fontWeight: 600 }
  },

  code: { color: TEXT_COLORS.primary, fontFamily: FONT_MONO },
  codeLink: { ...shared.linkButton, fontFamily: FONT_MONO }
};
