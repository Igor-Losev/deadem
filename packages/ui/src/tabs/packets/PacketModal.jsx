import { useMemo } from 'react';

import DetailModal from '../../components/DetailModal';
import HighlightedJson from '../../components/HighlightedJson';
import { jsonReplacer } from '../values';

import { stringifyPacket } from './packets';

const BYTES_PREVIEW_LENGTH = 256;

function previewReplacer(key, value) {
  if (value instanceof Uint8Array && value.length > BYTES_PREVIEW_LENGTH) {
    return `${jsonReplacer(key, value.subarray(0, BYTES_PREVIEW_LENGTH))} … (${value.length.toLocaleString('en-US')} bytes)`;
  }

  return jsonReplacer(key, value);
}

export default function PacketModal({ onClose, packet }) {
  const preview = useMemo(() => stringifyPacket(packet, previewReplacer), [ packet ]);

  return (
    <DetailModal
      details={[ [ 'tick', packet.tick ], [ 'seq', packet.sequence ] ]}
      getCopyText={() => stringifyPacket(packet, jsonReplacer)}
      onClose={onClose}
      title={packet.type.code}
    >
      <pre style={styles.json}><HighlightedJson json={preview} /></pre>
    </DetailModal>
  );
}

const styles = {
  json: { overflowWrap: 'anywhere', whiteSpace: 'pre-wrap' }
};
