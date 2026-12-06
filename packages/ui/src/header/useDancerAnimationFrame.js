import { useEffect, useState } from 'react';

import dancerAnimation from './dancer.json';
import { DANCER_LOOP_FRAMES } from './header';

export default function useDancerAnimationFrame(active) {
  const [ frame, setFrame ] = useState(dancerAnimation.ip);

  useEffect(() => {
    if (!active) {
      setFrame(dancerAnimation.ip);
      return undefined;
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
    }

    let animationFrameId;
    const startedAt = window.performance.now();

    const tick = (timestamp) => {
      const elapsedSeconds = (timestamp - startedAt) / 1000;
      const nextFrame = dancerAnimation.ip + (elapsedSeconds * dancerAnimation.fr) % DANCER_LOOP_FRAMES;

      setFrame(nextFrame);
      animationFrameId = window.requestAnimationFrame(tick);
    };

    animationFrameId = window.requestAnimationFrame(tick);

    return () => window.cancelAnimationFrame(animationFrameId);
  }, [ active ]);

  return frame;
}
