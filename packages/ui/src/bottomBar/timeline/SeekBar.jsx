import { Box, Slider } from '@mui/material';
import { useEffect, useRef, useState } from 'react';

import { REFRESH_INTERVAL_SEEK_BAR_MS } from '../../player/config';
import { formatTime } from '../../player/formatTime';

import { EVENT_TYPES } from './eventTypes';
import getTickPercent from './getTickPercent';
import * as styles from './SeekBar.styles';
import TimelineMarks from './TimelineMarks';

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
    <Box sx={styles.container}>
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
        sx={styles.slider}
      />

      {clip !== null && (
        <Box style={{ left: `${getTickPercent(clip.from, ticks)}%`, right: `${100 - getTickPercent(clip.to, ticks)}%` }} sx={styles.clip} />
      )}

      {loaded && <TimelineMarks onClick={onSeek} onHover={setHover} ticks={ticks} tracks={tracks} />}

      {hint !== null && (
        <Box style={{ left: `${hintPercent}%`, transform: `translateX(-${hintPercent}%)` }} sx={styles.hint}>
          {hint.label ? `${hint.label} · ` : ''}{tickInterval !== null ? `${formatTime(hint.tick * tickInterval)} / ` : ''}{hint.tick}
        </Box>
      )}
    </Box>
  );
}
