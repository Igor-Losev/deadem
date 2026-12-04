import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';
import SearchOffIcon from '@mui/icons-material/SearchOff';
import { memo } from 'react';

import EmptyState from '../../components/EmptyState';
import * as shared from '../../shared.styles';
import { matchesNumericFilter } from '../entities/entities';
import { TAB_LABELS } from '../tabLabels';

import Change from './Change';
import * as styles from './diff.styles';
import formatValue from './formatValue';

const OPERATION_ORDER = { CREATE: 0, DELETE: 1, LEAVE: 2, UPDATE: 3 };

function filterEvents(events, filter) {
  const trimmedFilter = filter.trim();

  if (!trimmedFilter) {
    return [ ...events ];
  }

  if (/^\d+$/.test(trimmedFilter)) {
    return events.filter((event) => matchesNumericFilter(event, trimmedFilter));
  }

  const lowerFilter = trimmedFilter.toLowerCase();
  const filtered = [ ];

  for (const event of events) {
    if (event.className.toLowerCase().includes(lowerFilter)) {
      filtered.push(event);
      continue;
    }

    const fields = event.fields.filter((field) => field.name.toLowerCase().includes(lowerFilter));

    if (fields.length > 0) {
      filtered.push({ ...event, fields });
    }
  }

  return filtered;
}

function EntityDiff({ diff, filter, onEntityOpen }) {
  if (diff.fullSnapshot) {
    return <EmptyState icon={InboxOutlinedIcon} text={`Full snapshot — too big to diff. See the ${TAB_LABELS.entities} tab for the full state.`} />;
  }

  if (diff.overflow) {
    return <EmptyState icon={InboxOutlinedIcon} text={`Too many changes to diff: ${diff.unitCount.toLocaleString('en-US')} fields in ${diff.eventCount.toLocaleString('en-US')} entities.`} />;
  }

  if (diff.events.length === 0) {
    return <EmptyState icon={InboxOutlinedIcon} text='No entity changes at this tick' />;
  }

  const events = filterEvents(diff.events, filter).sort((a, b) => OPERATION_ORDER[a.operation] - OPERATION_ORDER[b.operation]);

  if (events.length === 0) {
    return <EmptyState icon={SearchOffIcon} text='No changes match your filter' />;
  }

  return (
    <div style={styles.list}>
      {events.map((event, position) => (
        <div key={`${event.index}-${event.serial}-${position}`} style={styles.block}>
          <div style={styles.head}>
            <span style={styles.getChip(event.operation)}>{event.operation}</span>
            <span style={styles.className}>{event.className}</span>
            <span style={styles.index}>
              index={event.operation === 'DELETE'
                ? event.index
                : <span onClick={() => onEntityOpen(event.handle)} style={shared.entityLink} title='Open entity'>{event.index}</span>}
            </span>
          </div>

          {event.fields.map((field) => (
            <div key={field.name} style={styles.field}>
              <span style={styles.name}>{field.name}<span style={styles.type}>{field.type}</span>:</span>
              <Change next={formatValue(field.next)} previous={field.previous === undefined ? null : formatValue(field.previous)} />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export default memo(EntityDiff);
