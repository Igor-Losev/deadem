import { useEffect, useRef, useState } from 'react';

import { saveFile } from './clip';

/**
 * The worker lives as long as the component, so the demo is indexed only once.
 */
export default function useCutter({ blob, game, name }) {
  const workerRef = useRef(null);

  const [ cutting, setCutting ] = useState(false);
  const [ error, setError ] = useState(null);

  useEffect(() => {
    const worker = new Worker(new URL('./cutter.worker.js', import.meta.url), { type: 'module' });

    workerRef.current = worker;

    return () => worker.terminate();
  }, [ ]);

  const download = (clip) => {
    setCutting(true);
    setError(null);

    workerRef.current.onmessage = ({ data }) => {
      setCutting(false);

      if (data.error !== undefined) {
        setError(data.error);
      } else {
        saveFile(data.file, `${name.replace(/\.dem$/i, '')}-${clip.from}-${clip.to}.dem`);
      }
    };
    workerRef.current.postMessage({ blob, clip, gameCode: game.code });
  };

  return { cutting, download, error };
}
