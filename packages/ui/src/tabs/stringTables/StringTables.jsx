import StorageIcon from '@mui/icons-material/Storage';
import TableRowsIcon from '@mui/icons-material/TableRows';
import { useMemo, useState } from 'react';

import EmptyState from '../../components/EmptyState';
import ListTitle from '../ListTitle';
import SideList from '../SideList';
import SplitPanel from '../SplitPanel';

import EntryPanel from './EntryPanel';

export default function StringTables({ contentVersion, demo }) {
  const [selectedTableId, setSelectedTableId] = useState(null);

  const tables = useMemo(() => {
    const list = demo ? demo.stringTableContainer.getTables() : [];

    return [...list].sort((left, right) => left.type.code.localeCompare(right.type.code));
  }, [demo, contentVersion]);

  if (tables.length === 0) {
    return <EmptyState icon={StorageIcon} text='No string tables available' />;
  }

  const selectedTable = selectedTableId !== null
    ? tables.find((table) => table.id === selectedTableId) ?? null
    : null;

  const items = tables.map((table) => ({
    badge: table.getEntriesCount().toLocaleString('en-US'),
    key: table.id,
    subtitle: table.type.name,
    title: table.type.code
  }));

  return (
    <SplitPanel
      list={<SideList items={items} onSelect={setSelectedTableId} selectedKey={selectedTableId} />}
      narrow
      toolbar={<ListTitle count={tables.length} title='String tables' />}
    >
      {selectedTable
        ? <EntryPanel key={selectedTable.id} contentVersion={contentVersion} table={selectedTable} />
        : <EmptyState icon={TableRowsIcon} text='Select a table to view its entries' />}
    </SplitPanel>
  );
}
