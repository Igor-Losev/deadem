import { memo, useState } from 'react';

import EntryDetailModal from '../EntryDetailModal';
import Query from '../Query';

import { filterEvents } from './diff';
import DiffList from './DiffList';
import EntryChange from './EntryChange';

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
