import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import KeyboardIcon from '@mui/icons-material/Keyboard';
import TouchAppIcon from '@mui/icons-material/TouchApp';
import { Box } from '@mui/material';
import { useCallback, useMemo, useState } from 'react';

import ActionButton from '../../components/ActionButton';
import EmptyState from '../../components/EmptyState';
import PanelToolbar from '../../components/PanelToolbar';
import * as shared from '../../shared.styles';
import jsonReplacer from '../jsonReplacer';
import ListTitle from '../ListTitle';
import SideList from '../SideList';
import SplitPanel from '../SplitPanel';

import resolvePlayerName from './resolvePlayerName';
import StatePanel from './StatePanel';
import toPlainObject from './toPlainObject';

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
    return <EmptyState icon={KeyboardIcon} text='No user commands at this tick' />;
  }

  const items = rows.map(({ name, slot }) => ({
    key: slot,
    subtitle: name === null ? null : `slot ${slot}`,
    title: name ?? `Slot ${slot}`
  }));

  return (
    <SplitPanel
      list={<SideList items={items} onSelect={handleSelect} selectedKey={selectedSlot} />}
      narrow
      toolbar={<ListTitle count={rows.length} title='Players' />}
    >
      {selected ? (
        <>
          <PanelToolbar>
            <Box flex={1} sx={shared.panelTitle}>{selected.name ?? `Slot ${selected.slot}`}</Box>
            <ActionButton icon={ContentCopyIcon} onClick={handleCopyClicked} title={copied ? 'Copied!' : 'Copy JSON'} />
          </PanelToolbar>

          <StatePanel key={selected.slot} state={selected.command.state} />
        </>
      ) : <EmptyState icon={TouchAppIcon} text='Select a player to view the current input state' />}
    </SplitPanel>
  );
}
