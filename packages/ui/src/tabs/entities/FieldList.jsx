import { Box } from '@mui/material';

import ListRow from '../../components/ListRow';
import * as shared from '../../shared.styles';
import formatValue from '../formatValue';
import getValueKind from '../getValueKind';

import * as styles from './FieldList.styles';

function FieldValue({ field: { linked, value }, onEntityOpen }) {
  if (linked) {
    return <span onClick={() => onEntityOpen(value)} style={shared.entityLink} title='Open entity'>{value}</span>;
  }

  const kind = getValueKind(value);

  return <span style={shared.value[kind]}>{kind === 'empty' ? '—' : formatValue(value)}</span>;
}

/**
 * One handler serves all eyes, because they are drawn with styles: an entity can have thousands of fields.
 */
export default function FieldList({ changedKeys, entity, fields, onEntityOpen, onWatchToggle, watchedFields }) {
  const { class: { name: className }, handle, index } = entity;

  const getFieldId = (key) => `${handle}:${key}`;
  const watchedIds = new Set(watchedFields.map(({ id }) => id));

  const handleClicked = ({ clientX, currentTarget, target }) => {
    const position = [ ...currentTarget.children ].indexOf(target);

    if (position !== -1 && clientX < target.getBoundingClientRect().left + styles.EYE_AREA_WIDTH) {
      const { key } = fields[position];

      onWatchToggle({ className, handle, id: getFieldId(key), index, key });
    }
  };

  return (
    <Box onClick={handleClicked} sx={styles.list}>
      {fields.map((field) => {
        const { key, type } = field;
        const changed = changedKeys.has(key);

        return (
          <ListRow key={key} selected={watchedIds.has(getFieldId(key))} style={changed ? styles.changedRow : styles.row}>
            <span style={changed ? styles.changedKey : styles.key}>{key}</span>
            <span style={shared.typeBadge}>{type}</span>
            <span style={styles.value}><FieldValue field={field} onEntityOpen={onEntityOpen} /></span>
          </ListRow>
        );
      })}
    </Box>
  );
}
