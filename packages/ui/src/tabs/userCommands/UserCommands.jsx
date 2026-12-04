import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import KeyboardIcon from '@mui/icons-material/Keyboard';
import TouchAppIcon from '@mui/icons-material/TouchApp';
import { Box, Divider, Typography } from '@mui/material';
import { useCallback, useMemo, useState } from 'react';

import ActionButton from '../../components/ActionButton';
import EmptyState from '../../components/EmptyState';
import PanelToolbar from '../../components/PanelToolbar';
import { FONT_SIZE } from '../../theme';
import { jsonReplacer, toPlainObject } from '../utils';

import resolvePlayerName from './resolvePlayerName';
import SlotList from './SlotList';
import StatePanel from './StatePanel';

export default function UserCommands({ contentVersion, demo }) {
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [copied, setCopied] = useState(false);

  const rows = useMemo(() => {
    if (!demo) {
      return [];
    }

    return demo.getUserCommands().map((command) => ({
      command,
      name: resolvePlayerName(demo, command),
      slot: command.slot
    }));
  }, [demo, contentVersion]);

  const selected = selectedSlot !== null ? rows.find((row) => row.slot === selectedSlot) ?? null : null;

  const handleSelect = (slot) => {
    setSelectedSlot(slot);
    setCopied(false);
  };

  const handleCopyClicked = useCallback(() => {
    if (selected === null) {
      return;
    }

    navigator.clipboard.writeText(JSON.stringify(toPlainObject(selected.command.state), jsonReplacer, 2)).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, [selected]);

  if (rows.length === 0) {
    return (
      <Box color='text.primary' display='flex' minHeight={0}>
        <EmptyState
          icon={KeyboardIcon}
          text='No user commands at this tick'
        />
      </Box>
    );
  }

  return (
    <Box color='text.primary' display='flex' minHeight={0}>
      <SlotList onSelect={handleSelect} rows={rows} selectedSlot={selectedSlot} />

      <Divider orientation='vertical' flexItem />

      <Box display='flex' flex={1} flexDirection='column' minWidth={0} overflow='hidden'>
        {selected ? (
          <>
            <PanelToolbar>
              <Typography flex={1} fontSize={FONT_SIZE.md} fontWeight={600} minWidth={0} noWrap>
                {selected.name ?? `Slot ${selected.slot}`}
              </Typography>
              <ActionButton icon={ContentCopyIcon} onClick={handleCopyClicked} title={copied ? 'Copied!' : 'Copy JSON'} />
            </PanelToolbar>

            <StatePanel key={selected.slot} state={selected.command.state} />
          </>
        ) : (
          <EmptyState
            icon={TouchAppIcon}
            text='Select a player to view the current input state'
          />
        )}
      </Box>
    </Box>
  );
}
