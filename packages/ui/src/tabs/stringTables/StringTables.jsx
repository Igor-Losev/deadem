import StorageIcon from '@mui/icons-material/Storage';
import TableRowsIcon from '@mui/icons-material/TableRows';
import { useMemo, useState } from 'react';

import EmptyState from '../../components/EmptyState';
import ListTitle from '../../components/ListTitle';
import SideList from '../../components/SideList';
import SplitPanel from '../../components/SplitPanel';

import EntryPanel from './EntryPanel';

export default function StringTables({ contentVersion, demo }) {
  const [ selectedId, setSelectedId ] = useState(null);

  const tables = useMemo(
    () => [ ...demo.stringTableContainer.getTables() ].sort((left, right) => left.type.code.localeCompare(right.type.code)),
    [ contentVersion, demo ]
  );

  if (tables.length === 0) {
    return <EmptyState icon={StorageIcon} text='No string tables available' />;
  }

  const items = tables.map((table) => ({
    badge: table.getEntriesCount().toLocaleString('en-US'),
    key: table.id,
    subtitle: table.type.name,
    title: table.type.code
  }));

  const selectedTable = tables.find(({ id }) => id === selectedId);

  return (
    <SplitPanel
      list={<SideList items={items} onSelect={setSelectedId} selectedKey={selectedId} />}
      narrow
      toolbar={<ListTitle count={tables.length} title='String Tables' />}
    >
      {selectedTable === undefined
        ? <EmptyState icon={TableRowsIcon} text='Select a table to view its entries' />
        : <EntryPanel contentVersion={contentVersion} key={selectedId} table={selectedTable} />}
    </SplitPanel>
  );
}
