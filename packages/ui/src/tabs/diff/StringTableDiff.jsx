import { memo, useState } from 'react';

import Query from '../Query';
import EntryDetailModal from '../stringTables/EntryDetailModal';

import DiffList from './DiffList';
import EntryChange from './EntryChange';
import filterEvents from './filterEvents';

function StringTableDiff({ events, filter }) {
  const [ selected, setSelected ] = useState(null);

  const query = new Query(filter);

  return (
    <>
      <DiffList
        events={filterEvents(events, ({ name }) => query.includes(name), ({ key }) => query.includes(key ?? ''))}
        renderChange={(change, { name }) => <EntryChange change={change} key={change.id} onClick={() => setSelected({ entry: change.next, tableCode: name })} />}
      />

      {selected !== null && <EntryDetailModal entry={selected.entry} onClose={() => setSelected(null)} tableCode={selected.tableCode} />}
    </>
  );
}

export default memo(StringTableDiff);
