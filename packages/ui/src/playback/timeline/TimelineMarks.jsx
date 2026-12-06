import { Box } from '@mui/material';
import { memo } from 'react';

import { SURFACE_COLORS } from '../../theme/tokens';

import { EVENT_TYPES, getTickPercent } from './timeline';

function NumberMark({ color, number }) {
  return (
    <>
      <rect fill={color} height='24' rx='6' width='24' />
      <text x='12' y='17.5'>{number}</text>
    </>
  );
}

function TimelineMarks({ onClick, onHover, ticks, tracks }) {
  return (
    <Box sx={styles.marks}>
      {tracks.map((track) => {
        const { color, getLabel, icon, numbered } = EVENT_TYPES[track.type];

        return track.ticks.map((tick, index) => {
          const number = track.missed + index + 1;

          return (
            <svg
              key={`${track.id}:${index}`}
              onClick={() => onClick(tick)}
              onMouseEnter={() => onHover({ label: getLabel(track, number), tick })}
              onMouseLeave={() => onHover(null)}
              style={{ left: `${getTickPercent(tick, ticks)}%` }}
              viewBox='0 0 24 24'
            >
              {numbered ? <NumberMark color={color} number={number} /> : <path d={icon} fill={color} />}
            </svg>
          );
        });
      })}
    </Box>
  );
}

export default memo(TimelineMarks);

const styles = {
  marks: {
    height: 16,
    left: 0,
    pointerEvents: 'none',
    position: 'absolute',
    right: 0,
    top: 6,
    '& svg': {
      cursor: 'pointer',
      height: 16,
      marginLeft: '-8px',
      pointerEvents: 'auto',
      position: 'absolute',
      transformOrigin: 'bottom',
      transition: 'transform 120ms',
      userSelect: 'none',
      width: 16
    },
    '& svg:has(text)': { zIndex: 1 },
    '& svg:hover': { transform: 'scale(1.25)', zIndex: 2 },
    '& text': { fill: SURFACE_COLORS.page, fontSize: '15px', fontWeight: 700, textAnchor: 'middle' }
  }
};
