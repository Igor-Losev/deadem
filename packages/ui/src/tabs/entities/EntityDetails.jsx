import SortByAlphaIcon from '@mui/icons-material/SortByAlpha';
import { Box, Chip, Typography } from '@mui/material';
import { useMemo, useState } from 'react';

import ActionButton from '../../components/ActionButton';
import CopyButton from '../../components/CopyButton';
import FilterField from '../../components/FilterField';
import PanelToolbar from '../../components/PanelToolbar';
import * as shared from '../../shared.styles';
import jsonReplacer from '../jsonReplacer';
import Query from '../Query';

import { getChangedKeys, getFields } from './entities';
import * as styles from './EntityDetails.styles';
import FieldList from './FieldList';

export default function EntityDetails({ contentVersion, demo, entity, entityDiff, onEntityOpen, onWatchToggle, watchedFields }) {
  const [ changedOnly, setChangedOnly ] = useState(false);
  const [ filter, setFilter ] = useState('');
  const [ sorted, setSorted ] = useState(false);

  const fields = useMemo(() => getFields(demo, entity), [ contentVersion, demo, entity ]);
  const changedKeys = useMemo(() => getChangedKeys(entityDiff, entity, fields), [ entity, entityDiff, fields ]);

  const query = new Query(filter);
  const showsChangedOnly = changedOnly && changedKeys.size > 0;
  const visibleFields = fields.filter(({ key }) => query.includes(key) && (!showsChangedOnly || changedKeys.has(key)));

  if (sorted) {
    visibleFields.sort((left, right) => left.key.localeCompare(right.key));
  }

  const total = `${fields.length.toLocaleString('en-US')} fields`;

  return (
    <>
      <PanelToolbar>
        <Box sx={styles.heading}>
          <Typography noWrap sx={shared.panelTitle} title={entity.class.name}>{entity.class.name}</Typography>
          <Box sx={styles.index}>index={entity.index}</Box>
        </Box>
        {changedKeys.size > 0 && (
          <Chip
            component='button'
            label={`${changedKeys.size.toLocaleString('en-US')} changed`}
            onClick={() => setChangedOnly(!changedOnly)}
            size='small'
            sx={showsChangedOnly ? styles.changedChipActive : styles.changedChip}
            title={showsChangedOnly ? 'Show all fields' : 'Show only fields changed at this tick'}
            variant='outlined'
          />
        )}
        <Box sx={styles.count}>{visibleFields.length < fields.length ? `${visibleFields.length.toLocaleString('en-US')} / ${total}` : total}</Box>
        <ActionButton active={sorted} icon={SortByAlphaIcon} onClick={() => setSorted(!sorted)} title={sorted ? 'Natural order' : 'Sort alphabetically'} />
        <CopyButton getText={() => JSON.stringify(entity.unpackFlattened(), jsonReplacer, 2)} key={entity.handle} title='Copy JSON' />
      </PanelToolbar>
      <PanelToolbar>
        <FilterField onChange={setFilter} placeholder='Filter fields...' value={filter} />
      </PanelToolbar>

      <FieldList
        changedKeys={changedKeys}
        entity={entity}
        fields={visibleFields}
        onEntityOpen={onEntityOpen}
        onWatchToggle={onWatchToggle}
        watchedFields={watchedFields}
      />
    </>
  );
}
