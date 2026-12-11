import SortByAlphaIcon from '@mui/icons-material/SortByAlpha';
import { Box, Chip, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { useMemo, useState } from 'react';

import ActionButton from '../../components/ActionButton';
import CopyButton from '../../components/CopyButton';
import FilterField from '../../components/FilterField';
import PanelToolbar from '../../components/PanelToolbar';
import * as shared from '../../theme/shared.styles';
import { COLORS, FONT_SIZE } from '../../theme/tokens';
import Query from '../Query';
import { jsonReplacer } from '../values';

import { getChangedKeys, getFields } from './entities';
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

const baseIndex = { color: 'text.tertiary', flexShrink: 0, fontSize: FONT_SIZE.md };

const baseChangedChip = {
  borderColor: alpha(COLORS.changed, 0.5),
  color: COLORS.changed,
  flexShrink: 0,
  fontSize: FONT_SIZE.sm,
  fontWeight: 600,
  height: 22,
  '&.MuiChip-clickable:hover': { backgroundColor: alpha(COLORS.changed, 0.08) }
};

const styles = {
  heading: { alignItems: 'baseline', display: 'flex', flex: 1, gap: 0.75, minWidth: 0 },
  index: baseIndex,
  count: { ...baseIndex, fontSize: FONT_SIZE.sm },

  changedChip: baseChangedChip,

  changedChipActive: {
    ...baseChangedChip,
    backgroundColor: alpha(COLORS.changed, 0.16),
    '&.MuiChip-clickable:hover': { backgroundColor: alpha(COLORS.changed, 0.22) }
  }
};
