import { useCallback, useState } from 'react';

/**
 * Keeps the active tab and what other tabs asked it to show.
 */
export default function useTabs(player) {
  const [ activeKey, setActiveKey ] = useState('summary');
  const [ diffMode, setDiffMode ] = useState('entities');
  const [ entityRequest, setEntityRequest ] = useState(null);
  const [ packetRequest, setPacketRequest ] = useState(null);

  const openTab = useCallback((key) => {
    player.refresh();
    setActiveKey(key);
  }, [ player ]);

  const openDiff = useCallback((mode) => {
    setDiffMode(mode);
    openTab('diff');
  }, [ openTab ]);

  const openEntity = useCallback((handle) => {
    setEntityRequest({ handle });
    openTab('entities');
  }, [ openTab ]);

  const openPackets = useCallback((filter) => {
    setPacketRequest({ filter });
    openTab('packets');
  }, [ openTab ]);

  return { activeKey, diffMode, entityRequest, openDiff, openEntity, openPackets, openTab, packetRequest, setDiffMode };
}
