import { Box } from '@mui/material';

import ListRow from '../../components/ListRow';
import * as shared from '../../shared.styles';

import * as styles from './StatePanel.styles';
import toPlainObject from './toPlainObject';

function formatScalar(value) {
  if (typeof value === 'string') {
    return { kind: 'string', text: value };
  }

  if (typeof value === 'boolean') {
    return { kind: 'boolean', text: String(value) };
  }

  if (typeof value === 'number') {
    return { kind: 'number', text: Number.isInteger(value) ? value.toLocaleString('en-US') : value.toFixed(4) };
  }

  if (typeof value === 'bigint') {
    return { kind: 'number', text: value.toLocaleString('en-US') };
  }

  if (value instanceof Uint8Array) {
    return {
      kind: 'empty',
      text: value.length === 0 ? 'empty' : Array.from(value, (byte) => byte.toString(16).padStart(2, '0')).join(' ')
    };
  }

  if (value !== null && typeof value === 'object') {
    return { kind: 'empty', text: 'empty' };
  }

  return { kind: 'empty', text: String(value) };
}

function formatBits(value) {
  if (typeof value !== 'bigint' && !(typeof value === 'string' && /^\d+$/.test(value))) {
    return null;
  }

  const mask = BigInt(value);
  const bits = [];

  for (let bit = 0n; bit < 64n; bit++) {
    if ((mask >> bit) & 1n) {
      bits.push(bit.toString());
    }
  }

  return bits.length === 0 ? null : `bits: ${bits.join(', ')}`;
}

function Leaf({ depth, name, value }) {
  const { kind, text } = formatScalar(value);
  const bits = name.startsWith('buttonstate') ? formatBits(value) : null;

  return (
    <ListRow style={styles.row}>
      <span style={styles.getKey(depth)}>{name}</span>
      <span style={{ ...styles.value, ...shared.value[kind] }}>{text}</span>
      {bits !== null && <span style={styles.bits}>{bits}</span>}
    </ListRow>
  );
}

function Node({ depth, name, value }) {
  const isBranch = value !== null && typeof value === 'object' && !(value instanceof Uint8Array);

  if (!isBranch) {
    return <Leaf depth={depth} name={name} value={value} />;
  }

  const entries = Array.isArray(value)
    ? value.map((item, index) => [ `[${index}]`, item ])
    : Object.entries(value);

  if (entries.length === 0) {
    return <Leaf depth={depth} name={name} value={value} />;
  }

  return (
    <Box mt={depth === 0 ? 1.25 : 0.5}>
      <div style={styles.groupName}>
        {name}{Array.isArray(value) && <span style={styles.groupSize}> [{entries.length}]</span>}
      </div>

      <div style={styles.group}>
        {entries.map(([ key, item ]) => (
          <Node key={key} depth={depth + 1} name={key} value={item} />
        ))}
      </div>
    </Box>
  );
}

export default function StatePanel({ state }) {
  return (
    <Box sx={styles.panel}>
      {Object.entries(toPlainObject(state)).map(([ key, value ]) => (
        <Node key={key} depth={0} name={key} value={value} />
      ))}
    </Box>
  );
}
