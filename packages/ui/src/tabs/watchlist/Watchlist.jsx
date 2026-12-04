import VisibilityIcon from '@mui/icons-material/Visibility';
import { useMemo, useState } from 'react';

import EmptyState from '../../components/EmptyState';
import { useCurrentTick } from '../../player/tickStore';
import ListTitle from '../ListTitle';
import SplitPanel from '../SplitPanel';

import ChangeList from './ChangeList';
import FieldList from './FieldList';
import useFieldChanges, { NO_CHANGES } from './useFieldChanges';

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
    <SplitPanel
      list={<FieldList fields={fields} onRemove={onFieldToggle} onSelect={setSelectedId} selectedId={selectedField.id} values={values} />}
      toolbar={<ListTitle count={fields.length} title='Fields' />}
    >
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
    </SplitPanel>
  );
}
