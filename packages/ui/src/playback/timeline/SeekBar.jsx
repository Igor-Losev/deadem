import { Box, Slider } from '@mui/material';
import { useCallback, useState } from 'react';

import { formatTime } from '../../player/player';
import { BORDER_COLORS, BORDER_RADIUS_PX, COLORS, FONT_SIZE, SURFACE_COLORS, TEXT_COLORS } from '../../theme/tokens';

import { EVENT_TYPES, getTickPercent } from './timeline';
import TimelineMarks from './TimelineMarks';
import useSliderTick from './useSliderTick';

function Clip({ clip: { from, to }, ticks }) {
  const left = getTickPercent(Math.min(from, to), ticks);
  const right = getTickPercent(Math.max(from, to), ticks);

  return <Box style={{ left: `${left}%`, right: `${100 - right}%` }} sx={styles.clip} />;
}

function Hint({ label = '', tick, ticks }) {
  const percent = getTickPercent(tick, ticks);

  return (
    <Box style={{ left: `${percent}%`, transform: `translateX(-${percent}%)` }} sx={styles.hint}>
      {label !== '' && `${label} · `}{formatTime(tick * ticks.interval)} / {tick}
    </Box>
  );
}

export default function SeekBar({ clip, player, playing, tracks }) {
  const { ticks, tickStore } = player;

  const [ draggedTick, setDraggedTick ] = useState(null);
  const [ hover, setHover ] = useState(null);

  const tick = useSliderTick(tickStore, playing);
  const hint = draggedTick === null ? hover : { tick: draggedTick };
  const roundMarks = tracks.filter(({ type }) => EVENT_TYPES[type].numbered).flatMap((track) => track.ticks.map((value) => ({ value })));

  const seek = useCallback((value) => player.seek(value), [ player ]);

  const handleMouseMoved = ({ clientX, currentTarget }) => {
    const { left, width } = currentTarget.getBoundingClientRect();
    const ratio = Math.min(Math.max((clientX - left) / width, 0), 1);

    setHover({ tick: Math.round(ticks.first + ratio * (ticks.last - ticks.first)) });
  };

  const handleReleased = (event, value) => {
    setDraggedTick(null);
    seek(value);
  };

  return (
    <Box sx={styles.container}>
      <Slider
        color='secondary'
        disabled={ticks.first === ticks.last}
        marks={roundMarks}
        max={Math.max(ticks.first + 1, ticks.last)}
        min={ticks.first}
        onChange={(event, value) => setDraggedTick(value)}
        onChangeCommitted={handleReleased}
        onMouseLeave={() => setHover(null)}
        onMouseMove={handleMouseMoved}
        size='small'
        sx={styles.slider}
        value={draggedTick ?? tick}
      />

      {clip !== null && <Clip clip={clip} ticks={ticks} />}
      <TimelineMarks onClick={seek} onHover={setHover} ticks={ticks} tracks={tracks} />
      {hint !== null && <Hint {...hint} ticks={ticks} />}
    </Box>
  );
}

const styles = {
  container: { mb: '-8px', mx: 2, position: 'relative', pt: '22px' },

  slider: {
    borderRadius: 0,
    display: 'block',
    height: 3,
    padding: '8px 0',
    '& .MuiSlider-mark': { backgroundColor: TEXT_COLORS.primary, borderRadius: 0, height: 9, opacity: 1, width: 2 },
    '& .MuiSlider-rail': { opacity: 0.3 },
    '& .MuiSlider-rail, & .MuiSlider-track': { height: 3, transition: 'height 0.15s' },
    '& .MuiSlider-thumb': {
      height: 0,
      transition: 'height 0.15s, width 0.15s',
      width: 0,
      zIndex: 1,
      '&::after': { display: 'none' },
      '&:hover, &.Mui-focusVisible, &.Mui-active': { boxShadow: 'none' }
    },
    '&:hover, &.MuiSlider-dragging': {
      '& .MuiSlider-rail, & .MuiSlider-track': { height: 5 },
      '& .MuiSlider-thumb': { height: 14, width: 14 }
    }
  },

  clip: { backgroundColor: COLORS.clip, bottom: 7, height: 5, minWidth: 4, pointerEvents: 'none', position: 'absolute' },

  hint: {
    backgroundColor: SURFACE_COLORS.raised,
    border: `1px solid ${BORDER_COLORS.strong}`,
    borderRadius: `${BORDER_RADIUS_PX.small}px`,
    color: TEXT_COLORS.primary,
    fontSize: FONT_SIZE.sm,
    fontVariantNumeric: 'tabular-nums',
    lineHeight: 1,
    padding: '4px 6px',
    pointerEvents: 'none',
    position: 'absolute',
    top: -28,
    whiteSpace: 'nowrap',
    zIndex: 1
  }
};
