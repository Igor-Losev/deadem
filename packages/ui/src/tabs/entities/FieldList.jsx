import { mdiEye } from '@mdi/js';
import { Box } from '@mui/material';

import ListRow from '../../components/ListRow';
import VirtualList from '../../components/VirtualList';
import * as shared from '../../shared.styles';
import formatValue from '../formatValue';
import getValueKind from '../getValueKind';

import * as styles from './FieldList.styles';

function WatchButton({ onClick, watched }) {
  return (
    <button onClick={onClick} style={watched ? styles.watchedButton : styles.watchButton} title={watched ? 'Remove from Watchlist' : 'Add to Watchlist'} type='button'>
      <svg fill='currentColor' height='14' viewBox='0 0 24 24' width='14'><path d={mdiEye} /></svg>
    </button>
  );
}

function FieldValue({ field: { linked, value }, onEntityOpen }) {
  if (linked) {
    return <span onClick={() => onEntityOpen(value)} style={shared.entityLink} title='Open entity'>{value}</span>;
  }

  const kind = getValueKind(value);

  return <span style={shared.value[kind]}>{kind === 'empty' ? '—' : formatValue(value)}</span>;
}

export default function FieldList({ changedKeys, entity, fields, onEntityOpen, onWatchToggle, watchedFields }) {
  const { class: { name: className }, handle, index: entityIndex } = entity;

  const watchedIds = new Set(watchedFields.map(({ id }) => id));

  const renderField = (index, style) => {
    const field = fields[index];
    const { key, type } = field;
    const id = `${handle}:${key}`;
    const changed = changedKeys.has(key);
    const watched = watchedIds.has(id);

    return (
      <ListRow key={key} selected={watched} style={{ ...style, ...changed ? styles.changedRow : styles.row }}>
        <WatchButton onClick={() => onWatchToggle({ className, handle, id, index: entityIndex, key })} watched={watched} />
        <span style={changed ? styles.changedKey : styles.key}>{key}</span>
        <span style={shared.typeBadge}>{type}</span>
        <span style={styles.value}><FieldValue field={field} onEntityOpen={onEntityOpen} /></span>
      </ListRow>
    );
  };

  return (
    <Box sx={styles.list}>
      <VirtualList count={fields.length} renderRow={renderField} />
    </Box>
  );
}
