import KeyboardIcon from '@mui/icons-material/Keyboard';
import TouchAppIcon from '@mui/icons-material/TouchApp';
import { Box } from '@mui/material';
import { useMemo, useState } from 'react';

import CopyButton from '../../components/CopyButton';
import EmptyState from '../../components/EmptyState';
import ListTitle from '../../components/ListTitle';
import PanelToolbar from '../../components/PanelToolbar';
import SideList from '../../components/SideList';
import SplitPanel from '../../components/SplitPanel';
import resolvePlayerName from '../../games/resolvePlayerName';
import * as shared from '../../theme/shared.styles';
import { jsonReplacer, toPlainObject } from '../values';

import StatePanel from './StatePanel';

function getItems(demo) {
  return demo.getUserCommands().map((command) => {
    const name = resolvePlayerName(demo, command);

    return {
      key: command.slot,
      state: command.state,
      subtitle: name === null ? null : `slot ${command.slot}`,
      title: name ?? `Slot ${command.slot}`
    };
  });
}

export default function UserCommands({ contentVersion, demo }) {
  const [ selectedSlot, setSelectedSlot ] = useState(null);

  const items = useMemo(() => getItems(demo), [ contentVersion, demo ]);

  if (items.length === 0) {
    return <EmptyState icon={KeyboardIcon} text='No user commands at this tick' />;
  }

  const selected = items.find(({ key }) => key === selectedSlot);

  return (
    <SplitPanel
      list={<SideList items={items} onSelect={setSelectedSlot} selectedKey={selectedSlot} />}
      narrow
      toolbar={<ListTitle count={items.length} title='Players' />}
    >
      {selected === undefined ? <EmptyState icon={TouchAppIcon} text='Select a player to view the current input state' /> : (
        <>
          <PanelToolbar>
            <Box flex={1} sx={shared.panelTitle}>{selected.title}</Box>
            <CopyButton getText={() => JSON.stringify(toPlainObject(selected.state), jsonReplacer, 2)} key={selected.key} title='Copy JSON' />
          </PanelToolbar>

          <StatePanel key={selected.key} state={selected.state} />
        </>
      )}
    </SplitPanel>
  );
}
