import { Box } from '@mui/material';
import { useRef } from 'react';

/**
 * A hidden tab keeps its last content, so it is not rendered again until it is opened. A live tab is always rendered.
 */
export default function TabPanel({ active, children, live }) {
  const contentRef = useRef(children);

  if (active || live) {
    contentRef.current = children;
  }

  return <Box display={active ? 'contents' : 'none'}>{contentRef.current}</Box>;
}
