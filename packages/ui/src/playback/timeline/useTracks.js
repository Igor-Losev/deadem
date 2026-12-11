import { useEffect, useMemo, useState } from 'react';

/**
 * A track holds the ticks of one type of events, for example the kills of one player. It grows while the worker reads the demo.
 */
export default function useTracks(blob, gameCode) {
  const [ tracksById, setTracksById ] = useState({ });

  useEffect(() => {
    const worker = new Worker(new URL('./timeline.worker.js', import.meta.url), { type: 'module' });

    worker.onmessage = ({ data: track }) => setTracksById((current) => ({ ...current, [track.id]: track }));
    worker.postMessage({ blob, gameCode });

    return () => {
      worker.terminate();
      setTracksById({ });
    };
  }, [ blob, gameCode ]);

  return useMemo(() => Object.values(tracksById), [ tracksById ]);
}
