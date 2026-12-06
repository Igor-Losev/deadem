import CategoryIcon from '@mui/icons-material/Category';
import DataObjectIcon from '@mui/icons-material/DataObject';
import SearchOffIcon from '@mui/icons-material/SearchOff';
import { useEffect, useMemo, useState } from 'react';

import EmptyState from '../../components/EmptyState';
import FilterField from '../../components/FilterField';
import SplitPanel from '../../components/SplitPanel';
import Query from '../Query';

import { groupByClass } from './entities';
import EntityDetails from './EntityDetails';
import EntityTree from './EntityTree';

export default function EntityExplorer({ contentVersion, demo, entityDiff, onEntityOpen, onWatchToggle, openRequest, watchedFields }) {
  const [ filter, setFilter ] = useState('');
  const [ selectedHandle, setSelectedHandle ] = useState(null);

  const query = useMemo(() => new Query(filter), [ filter ]);
  const entities = useMemo(() => [ ...demo.getEntities() ], [ contentVersion, demo ]);

  const groups = useMemo(
    () => groupByClass(entities.filter((entity) => query.matches(entity.class.name, entity.index, entity.handle))),
    [ entities, query ]
  );

  useEffect(() => {
    if (openRequest !== null) {
      setFilter(String(openRequest.handle));
      setSelectedHandle(openRequest.handle);
    }
  }, [ openRequest ]);

  if (entities.length === 0) {
    return <EmptyState icon={CategoryIcon} text='No entities at this tick. Press Play or move the timeline forward.' />;
  }

  const selectedEntity = selectedHandle === null ? null : demo.getEntityByHandle(selectedHandle);

  return (
    <SplitPanel
      list={groups.length > 0
        ? <EntityTree groups={groups} onSelect={setSelectedHandle} query={query} selectedHandle={selectedHandle} />
        : <EmptyState icon={SearchOffIcon} text='No classes match your filter' />}
      toolbar={<FilterField icon={CategoryIcon} onChange={setFilter} placeholder='Filter by class, index or handle...' value={filter} />}
    >
      {selectedEntity === null ? <EmptyState icon={DataObjectIcon} text='Select an entity to view properties' /> : (
        <EntityDetails
          contentVersion={contentVersion}
          demo={demo}
          entity={selectedEntity}
          entityDiff={entityDiff}
          onEntityOpen={onEntityOpen}
          onWatchToggle={onWatchToggle}
          watchedFields={watchedFields}
        />
      )}
    </SplitPanel>
  );
}
