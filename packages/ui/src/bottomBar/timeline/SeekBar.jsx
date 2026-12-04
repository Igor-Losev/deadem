import { Box, Slider } from '@mui/material';
import { useEffect, useRef, useState } from 'react';

import { REFRESH_INTERVAL_SEEK_BAR_MS } from '../../player/config';
import { formatTime } from '../../player/formatTime';
import { BORDER_COLORS, BORDER_RADIUS_PX, COLORS, FONT_SIZE, SURFACE_COLORS, TEXT_COLORS } from '../../theme';

import { EVENT_TYPES } from './eventTypes';
import getTickPercent from './getTickPercent';
import TimelineMarks from './TimelineMarks';

const CONTAINER_SX = { mb: '-8px', mx: 2, position: 'relative', pt: '22px' };

const SLIDER_SX = {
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
};

const CLIP_SX = { backgroundColor: COLORS.clip, bottom: 7, height: 5, minWidth: 4, pointerEvents: 'none', position: 'absolute' };

const HINT_SX = {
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
};

export default function SeekBar({ clip, ticks, tickStore, tickInterval, tracks, disabled, onSeek, playing }) {
  const lastProgressUpdateRef = useRef(0);

  const [dragValue, setDragValue] = useState(null);
  const [hover, setHover] = useState(null);
  const [current, setCurrent] = useState(() => tickStore.getCurrent());

  const loaded = ticks.last > ticks.first;

  useEffect(() => {
    const updateCurrent = (force = false) => {
      const next = tickStore.getCurrent();
      const now = performance.now();

      if (
        force ||
        !playing ||
        now - lastProgressUpdateRef.current >= REFRESH_INTERVAL_SEEK_BAR_MS
      ) {
        lastProgressUpdateRef.current = now;
        setCurrent(next);
      }
    };

    updateCurrent(true);

    return tickStore.subscribe(() => updateCurrent(false));
  }, [playing, tickStore]);

  const handleChange = (event, value) => setDragValue(value);

  const handleChangeCommitted = (event, value) => {
    setDragValue(null);

    if (typeof onSeek === 'function') {
      onSeek(value);
    }
  };

  const handleMouseMove = ({ clientX, currentTarget }) => {
    const { left, width } = currentTarget.getBoundingClientRect();
    const ratio = Math.min(Math.max((clientX - left) / width, 0), 1);

    setHover({ tick: Math.round(ticks.first + ratio * (ticks.last - ticks.first)) });
  };

  const boundaries = tracks.filter(({ type }) => EVENT_TYPES[type].numbered).flatMap((track) => track.ticks.map((value) => ({ value })));
  const hint = dragValue === null ? hover : { tick: dragValue };
  const hintPercent = hint === null ? 0 : getTickPercent(hint.tick, ticks);

  return (
    <Box sx={CONTAINER_SX}>
      <Slider
        color='secondary'
        disabled={disabled}
        marks={boundaries}
        min={loaded ? ticks.first : 0}
        max={loaded ? ticks.last : 1}
        onChange={handleChange}
        onChangeCommitted={handleChangeCommitted}
        onMouseLeave={() => setHover(null)}
        onMouseMove={handleMouseMove}
        size='small'
        value={dragValue ?? (loaded ? Math.max(current, ticks.first) : 0)}
        sx={SLIDER_SX}
      />

      {clip !== null && (
        <Box style={{ left: `${getTickPercent(clip.from, ticks)}%`, right: `${100 - getTickPercent(clip.to, ticks)}%` }} sx={CLIP_SX} />
      )}

      {loaded && <TimelineMarks onClick={onSeek} onHover={setHover} ticks={ticks} tracks={tracks} />}

      {hint !== null && (
        <Box style={{ left: `${hintPercent}%`, transform: `translateX(-${hintPercent}%)` }} sx={HINT_SX}>
          {hint.label ? `${hint.label} · ` : ''}{tickInterval !== null ? `${formatTime(hint.tick * tickInterval)} / ` : ''}{hint.tick}
        </Box>
      )}
    </Box>
  );
}
