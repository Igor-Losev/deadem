import { Box } from '@mui/material';
import { memo } from 'react';

import { EVENT_TYPES } from '../../eventTypes';

import getTickPercent from './getTickPercent';

const MARKS_SX = {
  height: 16,
  left: 0,
  pointerEvents: 'none',
  position: 'absolute',
  right: 0,
  top: 4,
  '& svg': { cursor: 'pointer', height: 16, marginLeft: '-8px', pointerEvents: 'auto', position: 'absolute', transformOrigin: 'bottom', transition: 'transform 120ms', width: 16 },
  '& svg:hover': { transform: 'scale(1.25)', zIndex: 1 }
};

function TimelineMarks({ onClick, onHover, ticks, tracks }) {
  return (
    <Box sx={MARKS_SX}>
      {tracks.map(({ id, name, ticks: eventTicks, type }) => {
        const { color, icon, label } = EVENT_TYPES[type];

        return eventTicks.map((tick, index) => (
          <svg
            key={`${id}:${index}`}
            onClick={() => onClick(tick)}
            onMouseEnter={() => onHover({ label: `${name}: ${label}`, tick })}
            onMouseLeave={() => onHover(null)}
            style={{ left: `${getTickPercent(tick, ticks)}%` }}
            viewBox='0 0 24 24'
          >
            <path d={icon} fill={color} />
          </svg>
        ));
      })}
    </Box>
  );
}

export default memo(TimelineMarks);
