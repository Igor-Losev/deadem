import { memo } from 'react';

import useKillTicks from '../../hooks/useKillTicks';
import { TEXT_COLORS } from '../../theme';

const MARKS_STYLE = { height: 5, left: 16, pointerEvents: 'none', position: 'absolute', top: 1, width: 'calc(100% - 32px)' };

function KillMarks({ blob, library, ticks }) {
  const killTicksByPlayer = useKillTicks(blob, library);

  return (
    <svg preserveAspectRatio='none' style={MARKS_STYLE} viewBox={`${ticks.first} 0 ${ticks.last - ticks.first} 1`}>
      <path
        d={Object.values(killTicksByPlayer).flat().map((tick) => `M${tick} 0V1`).join('')}
        stroke={TEXT_COLORS.secondary}
        strokeWidth={2}
        vectorEffect='non-scaling-stroke'
      />
    </svg>
  );
}

export default memo(KillMarks);
