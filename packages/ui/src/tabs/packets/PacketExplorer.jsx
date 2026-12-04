import { Box } from '@mui/material';
import { useDeferredValue, useEffect, useState } from 'react';

import FilterField from '../../components/FilterField';
import PanelToolbar from '../../components/PanelToolbar';

import PacketModal from './PacketModal';
import PacketTable from './PacketTable';

export default function PacketExplorer({ diffTick, exampleMessageType, filterRequest, history, onDiffOpen, onTabOpen }) {
  const [ filter, setFilter ] = useState('');
  const [ openedPacket, setOpenedPacket ] = useState(null);

  const deferredFilter = useDeferredValue(filter);

  useEffect(() => {
    if (filterRequest !== null) {
      setFilter(filterRequest.filter);
    }
  }, [ filterRequest ]);

  return (
    <Box display='flex' flexDirection='column' minHeight={0}>
      <PanelToolbar>
        <FilterField onChange={setFilter} placeholder={`Filter by packet or message type (e.g. ${exampleMessageType})`} value={filter} />
      </PanelToolbar>

      <Box flex={1} minHeight={0} overflow='auto'>
        <PacketTable
          diffTick={diffTick}
          filter={deferredFilter}
          history={history}
          onDiffOpen={onDiffOpen}
          onPacketOpen={setOpenedPacket}
          onTabOpen={onTabOpen}
        />
      </Box>

      {openedPacket !== null && <PacketModal onClose={() => setOpenedPacket(null)} packet={openedPacket} />}
    </Box>
  );
}
