import { memo } from 'react';

import * as shared from '../../shared.styles';
import Query from '../Query';

import DiffList from './DiffList';
import FieldChange from './FieldChange';
import filterEvents from './filterEvents';

function EntityDiff({ events, filter, onEntityOpen }) {
  const query = new Query(filter);
  const filteredEvents = filterEvents(events, ({ handle, index, name }) => query.matches(name, index, handle), ({ name }) => query.matches(name));

  return (
    <DiffList
      events={filteredEvents.sort((left, right) => left.operation.localeCompare(right.operation))}
      getDetails={({ handle, index, operation }) => (
        <>
          index={operation === 'DELETE' ? index : <span onClick={() => onEntityOpen(handle)} style={shared.entityLink} title='Open entity'>{index}</span>}
        </>
      )}
      renderChange={(change) => <FieldChange change={change} key={change.name} />}
    />
  );
}

export default memo(EntityDiff);
