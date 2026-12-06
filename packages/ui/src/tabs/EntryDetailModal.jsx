import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';
import { Box, Typography } from '@mui/material';
import { useMemo } from 'react';

import DetailModal from '../components/DetailModal';
import EmptyState from '../components/EmptyState';
import HighlightedJson from '../components/HighlightedJson';
import { FONT_SIZE } from '../theme/tokens';

import { jsonReplacer, toHex } from './values';

const BYTES_PREVIEW_LENGTH = 512;
const HEX_LINES = /(.{47}) /g;

function formatBytes(bytes) {
  return toHex(bytes).replace(HEX_LINES, '$1\n');
}

function Bytes({ bytes }) {
  const isCut = bytes.length > BYTES_PREVIEW_LENGTH;

  return (
    <>
      <Typography sx={styles.size}>
        {bytes.length.toLocaleString('en-US')} bytes{isCut ? ` (showing first ${BYTES_PREVIEW_LENGTH})` : ''}
      </Typography>
      <pre>{formatBytes(bytes.subarray(0, BYTES_PREVIEW_LENGTH))}</pre>
    </>
  );
}

function Json({ value }) {
  const json = useMemo(() => JSON.stringify(value, jsonReplacer, 2), [ value ]);

  return <pre><HighlightedJson json={json} /></pre>;
}

function NoValue() {
  return (
    <Box display='flex' height='100%'>
      <EmptyState icon={InboxOutlinedIcon} text='No value' />
    </Box>
  );
}

export default function EntryDetailModal({ entry: { id, key, value }, onClose, tableCode }) {
  const isBytes = value instanceof Uint8Array;
  const isEmpty = value === null || value === undefined;
  const hasText = isBytes ? value.length > 0 : !isEmpty;

  return (
    <DetailModal
      details={[ [ 'slot', id ], [ 'key', key || '—' ] ]}
      getCopyText={hasText ? () => isBytes ? formatBytes(value) : JSON.stringify(value, jsonReplacer, 2) : null}
      onClose={onClose}
      title={tableCode}
    >
      {isEmpty && <NoValue />}
      {isBytes && <Bytes bytes={value} />}
      {!isEmpty && !isBytes && <Json value={value} />}
    </DetailModal>
  );
}

const styles = {
  size: { color: 'text.secondary', fontSize: FONT_SIZE.xs, mb: 1 }
};
