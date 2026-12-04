import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';
import SearchOffIcon from '@mui/icons-material/SearchOff';
import { memo, useState } from 'react';

import EmptyState from '../../components/EmptyState';
import ListRow from '../../components/ListRow';
import EntryDetailModal from '../stringTables/EntryDetailModal';
import { getValuePreview } from '../stringTables/format';
import { TAB_LABELS } from '../tabLabels';

import Change from './Change';
import formatValue from './formatValue';
import * as styles from './StringTableDiff.styles';

function getEntryOperation(change) {
  if (change.previous === null) {
    return 'CREATE';
  }

  if (change.next.value === null && change.previous.value !== null) {
    return 'CLEAR';
  }

  return 'UPDATE';
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value) && !ArrayBuffer.isView(value);
}

function buildValueRows(change) {
  if (change.previous === null) {
    return null;
  }

  const prev = change.previous.value;
  const next = change.next.value;

  if (!isPlainObject(prev) || !isPlainObject(next)) {
    return null;
  }

  const rows = [];

  for (const key of new Set([ ...Object.keys(prev), ...Object.keys(next) ])) {
    const prevText = formatValue(prev[key]);
    const nextText = formatValue(next[key]);

    if (prevText !== nextText) {
      rows.push({ key, nextText, prevText });
    }
  }

  return rows;
}

function filterEvents(events, filter) {
  const lowerFilter = filter.trim().toLowerCase();

  if (!lowerFilter) {
    return events;
  }

  const filtered = [ ];

  for (const event of events) {
    if (event.tableCode.toLowerCase().includes(lowerFilter)) {
      filtered.push(event);
      continue;
    }

    const entries = event.entries.filter((change) => String(change.key ?? '').toLowerCase().includes(lowerFilter));

    if (entries.length > 0) {
      filtered.push({ ...event, entries });
    }
  }

  return filtered;
}

function preview(entry) {
  return getValuePreview(entry.value).text;
}

function StringTableDiff({ diff, filter }) {
  const [selected, setSelected] = useState(null);

  if (diff.fullSnapshot) {
    return <EmptyState icon={InboxOutlinedIcon} text={`Full snapshot — too big to diff. See the ${TAB_LABELS.stringtables} tab for the full state.`} />;
  }

  if (diff.overflow) {
    return <EmptyState icon={InboxOutlinedIcon} text={`Too many changes to diff: ${diff.unitCount.toLocaleString('en-US')} entries in ${diff.eventCount.toLocaleString('en-US')} tables.`} />;
  }

  if (diff.events.length === 0) {
    return <EmptyState icon={InboxOutlinedIcon} text='No string table changes at this tick' />;
  }

  const events = filterEvents(diff.events, filter);

  if (events.length === 0) {
    return <EmptyState icon={SearchOffIcon} text='No changes match your filter' />;
  }

  return (
    <>
      <div style={styles.list}>
        {events.map((event, position) => (
          <div key={`${event.tableCode}-${position}`} style={styles.block}>
            <div style={styles.tableHead}>
              <span style={styles.getChip(event.operation)}>{event.operation}</span>
              <span style={styles.className}>{event.tableCode}</span>
              <span style={styles.index}>entries={event.entryCount}</span>
            </div>

            {event.entries.map((change) => {
              const rows = buildValueRows(change);
              const operation = getEntryOperation(change);

              return (
                <ListRow
                  key={change.id}
                  onClick={() => setSelected({ entry: change.next, tableCode: event.tableCode })}
                >
                  <div style={styles.field}>
                    {operation !== 'UPDATE' && <span style={styles.getEntryChip(operation)}>{operation}</span>}
                    <span style={styles.name}>
                      {change.key || '—'}<span style={styles.slot}> #{change.id}</span>:
                    </span>
                    {rows === null && <Change next={preview(change.next)} previous={change.previous === null ? null : preview(change.previous)} />}
                    {rows?.length === 0 && <span style={styles.slot}>decoded value unchanged</span>}
                  </div>

                  {rows?.map((row) => (
                    <div key={row.key} style={styles.keyRow}>
                      <span style={styles.name}>{row.key}:</span>
                      <Change next={row.nextText} previous={row.prevText} />
                    </div>
                  ))}
                </ListRow>
              );
            })}
          </div>
        ))}
      </div>

      {selected && (
        <EntryDetailModal entry={selected.entry} onClose={() => setSelected(null)} tableCode={selected.tableCode} />
      )}
    </>
  );
}

export default memo(StringTableDiff);
