import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';
import { Box, Typography } from '@mui/material';
import { useMemo } from 'react';

import DetailModal from '../../components/DetailModal';
import EmptyState from '../../components/EmptyState';
import HighlightedJson from '../HighlightedJson';

import * as styles from './EntryDetailModal.styles';
import { HEX_PREVIEW_BYTES, formatBytesHex, formatBytesHexFull, stringifyValue } from './format';

export default function EntryDetailModal({ entry, onClose, tableCode }) {
  const value = entry.value;
  const isBytes = value instanceof Uint8Array;
  const isEmpty = value === null || value === undefined;

  const bytesPreview = useMemo(() => isBytes ? formatBytesHex(value) : null, [isBytes, value]);
  const json = useMemo(() => !isBytes && !isEmpty ? stringifyValue(value) : null, [isBytes, isEmpty, value]);

  const copyText = useMemo(
    () => isBytes ? (bytesPreview.hex ? formatBytesHexFull(value) : null) : json,
    [isBytes, bytesPreview, value, json]
  );

  return (
    <DetailModal
      copyText={copyText}
      details={[ [ 'slot', entry.id ], [ 'key', entry.key || '—' ] ]}
      onClose={onClose}
      title={tableCode}
    >
      {isEmpty ? (
        <Box display='flex' height='100%'>
          <EmptyState icon={InboxOutlinedIcon} text='No value' />
        </Box>
      ) : isBytes ? (
        <>
          <Typography sx={styles.size}>
            {value.length.toLocaleString('en-US')} bytes{bytesPreview.truncated ? ` (showing first ${HEX_PREVIEW_BYTES})` : ''}
          </Typography>
          <pre>{bytesPreview.hex}</pre>
        </>
      ) : (
        <pre><HighlightedJson json={json} /></pre>
      )}
    </DetailModal>
  );
}
