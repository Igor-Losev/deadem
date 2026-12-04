import { Box } from '@mui/material';

import ListRow from '../../components/ListRow';
import * as shared from '../../shared.styles';
import getValueKind from '../getValueKind';
import toHex from '../toHex';

import * as styles from './StatePanel.styles';
import toPlainObject from './toPlainObject';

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
