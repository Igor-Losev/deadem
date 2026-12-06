import { Box, Slider } from '@mui/material';
import { useCallback, useState } from 'react';

import { formatTime } from '../../player/formatTime';

import { EVENT_TYPES } from './eventTypes';
import getTickPercent from './getTickPercent';
import * as styles from './SeekBar.styles';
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
