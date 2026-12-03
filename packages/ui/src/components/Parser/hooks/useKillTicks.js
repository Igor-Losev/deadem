import { useEffect, useState } from 'react';

export default function useKillTicks(blob, library) {
  const [ killTicksByPlayer, setKillTicksByPlayer ] = useState({});

  useEffect(() => {
    const worker = new Worker(new URL('../killTicks.worker.js', import.meta.url), { type: 'module' });

    worker.onmessage = ({ data: { key, killTicks } }) => setKillTicksByPlayer((current) => ({ ...current, [key]: killTicks }));
    worker.postMessage({ blob, library });

    return () => worker.terminate();
  }, [ blob, library ]);

  return killTicksByPlayer;
}
