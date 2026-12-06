import { memo } from 'react';

import Query from '../Query';

import * as diff from './diff.styles';
import DiffList from './DiffList';
import FieldChange from './FieldChange';
import filterEvents from './filterEvents';

function UserCommandDiff({ events, filter }) {
  const query = new Query(filter);

  return (
    <DiffList
      events={filterEvents(events, ({ name, slot }) => query.matches(name, slot), ({ name }) => query.matches(name))}
      getDetails={({ gap, number, slot }) => (
        <>
          <span style={diff.label}>slot=<span style={diff.value}>{slot}</span></span>
          <span style={diff.label}>cmd=<span style={diff.value}>{number}</span></span>
          {gap > 0 && <span style={diff.label}>gap=<span style={diff.value}>{gap}</span></span>}
        </>
      )}
      renderChange={(change) => <FieldChange change={change} key={change.name} />}
    />
  );
}

export default memo(UserCommandDiff);
