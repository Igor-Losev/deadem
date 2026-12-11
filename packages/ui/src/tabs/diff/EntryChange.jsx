import ListRow from '../../components/ListRow';
import { TEXT_COLORS } from '../../theme/tokens';
import Change from '../Change';
import { formatValue, getValuePreview } from '../values';

import * as diff from './diff.styles';

function getOperation(previous, next) {
  if (previous === null) {
    return 'CREATE';
  }

  return next.value === null && previous.value !== null ? 'CLEAR' : 'UPDATE';
}

function getIsPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value) && !ArrayBuffer.isView(value);
}

function getChangedFields(previous, next) {
  return Object.keys({ ...previous, ...next })
    .map((key) => ({ key, next: formatValue(next[key]), previous: formatValue(previous[key]) }))
    .filter((field) => field.next !== field.previous);
}

function getPreview(entry) {
  return getValuePreview(entry.value).text;
}

export default function EntryChange({ change: { id, key, next, previous }, onClick }) {
  const operation = getOperation(previous, next);
  const fields = getIsPlainObject(previous?.value) && getIsPlainObject(next.value) ? getChangedFields(previous.value, next.value) : null;

  return (
    <ListRow onClick={onClick}>
      <div style={diff.row}>
        {operation !== 'UPDATE' && <span style={styles.getEntryChip(operation)}>{operation}</span>}
        <span style={diff.key}>{key || '—'}</span>
        <span style={styles.slot}>#{id}</span>
        {fields === null && <span style={diff.change}><Change next={getPreview(next)} previous={previous === null ? null : getPreview(previous)} /></span>}
        {fields?.length === 0 && <span style={styles.slot}>decoded value unchanged</span>}
      </div>

      {fields?.map((field) => (
        <div key={field.key} style={styles.fieldRow}>
          <span style={diff.key}>{field.key}</span>
          <span style={diff.change}><Change next={field.next} previous={field.previous} /></span>
        </div>
      ))}
    </ListRow>
  );
}

const styles = {
  getEntryChip: (operation) => ({ ...diff.getChip(operation), alignSelf: 'center', lineHeight: '16px', minWidth: 0, padding: '0 5px' }),
  fieldRow: { ...diff.row, paddingLeft: 30 },
  slot: { color: TEXT_COLORS.tertiary, flexShrink: 0 }
};
