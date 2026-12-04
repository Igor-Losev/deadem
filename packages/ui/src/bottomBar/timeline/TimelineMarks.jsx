import { Box } from '@mui/material';
import { memo } from 'react';

import { EVENT_TYPES } from './eventTypes';
import getTickPercent from './getTickPercent';
import * as styles from './TimelineMarks.styles';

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
