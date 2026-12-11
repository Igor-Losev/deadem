import { Box } from '@mui/material';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';

import { FONT_MONO, FONT_SIZE } from '../theme/tokens';

const OVERSCAN = 10;

/**
 * Renders only the rows in view, and scrolls to the active row when it changes.
 * During playback it does so only if the last active row was in view, so that the user can scroll away.
 */
export default function VirtualList({ activeIndex = -1, count, playing = false, renderRow }) {
  const lastActiveIndexRef = useRef(0);

  const [ scrollNode, setScrollNode ] = useState(null);
  const [ scrollTop, setScrollTop ] = useState(0);
  const [ viewportHeight, setViewportHeight ] = useState(0);

  useLayoutEffect(() => {
    if (scrollNode === null) {
      return undefined;
    }

    setViewportHeight(scrollNode.clientHeight);

    const observer = new ResizeObserver(([ observed ]) => setViewportHeight(observed.contentRect.height));

    observer.observe(scrollNode);

    return () => observer.disconnect();
  }, [ scrollNode ]);

  useEffect(() => {
    if (scrollNode === null || activeIndex === -1) {
      return;
    }

    const { clientHeight, scrollTop: top } = scrollNode;
    const getIsInView = (index) => index * styles.ROW_HEIGHT >= top && (index + 1) * styles.ROW_HEIGHT <= top + clientHeight;

    if (!getIsInView(activeIndex) && (!playing || getIsInView(lastActiveIndexRef.current))) {
      scrollNode.scrollTop = activeIndex * styles.ROW_HEIGHT - clientHeight / 2;
    }

    lastActiveIndexRef.current = activeIndex;
  }, [ activeIndex, playing, scrollNode ]);

  const visibleTop = Math.min(scrollTop, count * styles.ROW_HEIGHT - viewportHeight);
  const startIndex = Math.max(0, Math.floor(visibleTop / styles.ROW_HEIGHT) - OVERSCAN);
  const endIndex = Math.min(count, Math.ceil((visibleTop + viewportHeight) / styles.ROW_HEIGHT) + OVERSCAN);
  const rows = [ ];

  for (let index = startIndex; index < endIndex; index++) {
    rows.push(renderRow(index, { ...styles.row, top: index * styles.ROW_HEIGHT }));
  }

  return (
    <Box flex={1} onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)} overflow='auto' ref={setScrollNode}>
      <div style={{ height: count * styles.ROW_HEIGHT, position: 'relative' }}>
        {rows}
      </div>
    </Box>
  );
}

const ROW_HEIGHT = 26;

const styles = {
  ROW_HEIGHT,

  row: {
    alignItems: 'center',
    display: 'flex',
    fontFamily: FONT_MONO,
    fontSize: FONT_SIZE.sm,
    gap: 10,
    height: ROW_HEIGHT,
    left: 0,
    padding: '0 12px',
    position: 'absolute',
    right: 0,
    whiteSpace: 'nowrap'
  }
};
