import VisibilityIcon from '@mui/icons-material/Visibility';
import { Box, Divider } from '@mui/material';
import { useMemo, useState } from 'react';

import EmptyState from '../../components/EmptyState';
import PanelToolbar from '../../components/PanelToolbar';
import { useCurrentTick } from '../../player/tickStore';
import { FONT_SIZE } from '../../theme';

import ChangeList from './ChangeList';
import FieldList from './FieldList';
import useFieldChanges, { NO_CHANGES } from './useFieldChanges';

const LIST_MAX_WIDTH_PX = 540;

export default function Watchlist({ active, blob, contentVersion, demo, fields, library, onEntityOpen, onFieldToggle, onSeek, playing, seeking, tickStore }) {
  const [ selectedId, setSelectedId ] = useState(null);

  const changes = useFieldChanges(blob, library, fields, active);
  const tick = useCurrentTick(tickStore, active);
  const loadedTick = useCurrentTick(tickStore, active && !seeking);

  const values = useMemo(
    () => fields.map(({ handle, key }) => demo?.getEntityByHandle(handle)?.getField(key)),
    [ contentVersion, demo, fields, loadedTick ]
  );

  if (fields.length === 0) {
    return <EmptyState icon={VisibilityIcon} text='Nothing to watch yet. Open an entity and click the eye next to a field.' />;
  }

  const selectedField = fields.find(({ id }) => id === selectedId) ?? fields.at(-1);

  return (
    <Box color='text.primary' display='flex' minHeight={0}>
      <Box display='flex' flex={1} flexDirection='column' maxWidth={LIST_MAX_WIDTH_PX} overflow='hidden'>
        <PanelToolbar>
          <Box fontSize={FONT_SIZE.md} fontWeight={600}>Fields</Box>
        </PanelToolbar>
        <Box flex={1} overflow='auto'>
          <FieldList fields={fields} onRemove={onFieldToggle} onSelect={setSelectedId} selectedId={selectedField.id} values={values} />
        </Box>
      </Box>

      <Divider orientation='vertical' flexItem />

      <Box display='flex' flex={1} flexDirection='column' minWidth={0}>
        <ChangeList
          key={selectedField.id}
          changes={changes[selectedField.id] ?? NO_CHANGES}
          field={selectedField}
          onEntityOpen={onEntityOpen}
          onSeek={onSeek}
          playing={playing}
          tick={tick}
          tickInterval={demo?.server?.tickInterval}
        />
      </Box>
    </Box>
  );
}
