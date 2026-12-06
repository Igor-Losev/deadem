import { memo } from 'react';

import * as shared from '../../theme/shared.styles';
import Query from '../Query';

import { filterEvents } from './diff';
import * as diff from './diff.styles';
import DiffList from './DiffList';
import FieldChange from './FieldChange';

function EntityDiff({ events, filter, onEntityOpen }) {
  const query = new Query(filter);
  const filteredEvents = filterEvents(events, ({ handle, index, name }) => query.matches(name, index, handle), ({ name }) => query.matches(name));

  return (
    <DiffList
      events={filteredEvents.sort((left, right) => left.operation.localeCompare(right.operation))}
      getDetails={({ handle, index, operation }) => (
        <span style={diff.label}>
          index={operation === 'DELETE' ? <span style={diff.value}>{index}</span> : <span onClick={() => onEntityOpen(handle)} style={shared.entityLink} title='Open entity'>{index}</span>}
        </span>
      )}
      renderChange={(change) => <FieldChange change={change} key={change.name} />}
    />
  );
}

export default memo(EntityDiff);
