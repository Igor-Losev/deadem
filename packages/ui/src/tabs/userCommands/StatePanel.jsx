import { Box } from '@mui/material';

import ListRow from '../../components/ListRow';
import * as shared from '../../theme/shared.styles';
import { BORDER_COLORS, COLORS, FONT_MONO, FONT_SIZE, TEXT_COLORS } from '../../theme/tokens';
import { getValueKind, toHex, toPlainObject } from '../values';

const BUTTON_COUNT = 64;

function formatValue(value) {
  if (typeof value === 'bigint' || Number.isInteger(value)) {
    return value.toLocaleString('en-US');
  }

  if (typeof value === 'number') {
    return value.toFixed(4);
  }

  if (value === null || typeof value !== 'object') {
    return String(value);
  }

  return value.length > 0 ? toHex(value) : 'empty';
}

/**
 * Button states are 64-bit masks. Protobuf returns them as strings or as bigints.
 */
function getPressedButtons(name, value) {
  if (!name.startsWith('buttonstate') || !/^\d+$/.test(value)) {
    return [ ];
  }

  const mask = BigInt(value);

  return Array.from({ length: BUTTON_COUNT }, (_, bit) => bit).filter((bit) => (mask >> BigInt(bit)) & 1n);
}

function Leaf({ depth, name, value }) {
  const buttons = getPressedButtons(name, value);

  return (
    <ListRow style={styles.row}>
      <span style={styles.getKey(depth)}>{name}</span>
      <span style={{ ...styles.value, ...shared.value[typeof value === 'object' ? 'empty' : getValueKind(value)] }}>{formatValue(value)}</span>
      {buttons.length > 0 && <span style={styles.bits}>bits: {buttons.join(', ')}</span>}
    </ListRow>
  );
}

function Group({ depth, name, value }) {
  const isArray = Array.isArray(value);

  return (
    <Box mt={depth === 0 ? 1.25 : 0.5}>
      <div style={styles.groupName}>
        {name}{isArray && <span style={styles.groupSize}> [{value.length}]</span>}
      </div>

      <div style={styles.group}>
        {Object.entries(value).map(([ key, item ]) => <Node depth={depth + 1} key={key} name={isArray ? `[${key}]` : key} value={item} />)}
      </div>
    </Box>
  );
}

function Node({ depth, name, value }) {
  const isGroup = value !== null && typeof value === 'object' && !ArrayBuffer.isView(value) && Object.keys(value).length > 0;

  return isGroup ? <Group depth={depth} name={name} value={value} /> : <Leaf depth={depth} name={name} value={value} />;
}

export default function StatePanel({ state }) {
  return (
    <Box sx={styles.panel}>
      {Object.entries(toPlainObject(state)).map(([ key, value ]) => <Node depth={0} key={key} name={key} value={value} />)}
    </Box>
  );
}

const KEY_WIDTH = 200;
const KEY_WIDTH_MIN = 90;
const INDENT = 16;

const styles = {
  panel: { flex: 1, fontFamily: FONT_MONO, fontSize: FONT_SIZE.sm, lineHeight: 1.6, overflow: 'auto', padding: '4px 14px 14px' },
  group: { borderLeft: `1px solid ${BORDER_COLORS.subtle}`, marginLeft: 6, paddingLeft: 10 },
  groupName: { color: COLORS.jsonKey, fontWeight: 600 },
  groupSize: { color: TEXT_COLORS.tertiary, fontWeight: 400 },
  row: { display: 'flex', gap: 8, padding: '1px 0' },
  getKey: (depth) => ({ color: TEXT_COLORS.secondary, flexShrink: 0, width: Math.max(KEY_WIDTH - depth * INDENT, KEY_WIDTH_MIN) }),
  value: { minWidth: 0, overflowWrap: 'anywhere' },
  bits: { color: TEXT_COLORS.tertiary, flexShrink: 0 }
};
