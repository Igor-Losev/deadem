import { memo } from 'react';

import Query from '../Query';

import DiffList from './DiffList';
import FieldChange from './FieldChange';
import filterEvents from './filterEvents';

function UserCommandDiff({ events, filter }) {
  const query = new Query(filter);

  return (
    <DiffList
      events={filterEvents(events, ({ name, slot }) => query.matches(name, slot), ({ name }) => query.matches(name))}
      getDetails={({ gap, number, slot }) => `slot=${slot} cmd=${number}${gap > 0 ? ` gap=${gap}` : ''}`}
      renderChange={(change) => <FieldChange change={change} key={change.name} />}
    />
  );
}

export default memo(UserCommandDiff);
