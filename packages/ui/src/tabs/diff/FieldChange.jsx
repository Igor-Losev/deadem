import formatValue from '../formatValue';

import Change from './Change';
import * as styles from './diff.styles';

export default function FieldChange({ change: { name, next, previous, type } }) {
  return (
    <div style={styles.field}>
      <span style={styles.name}>{name}{type !== undefined && <span style={styles.type}>{type}</span>}:</span>
      <Change next={formatValue(next)} previous={previous === undefined ? null : formatValue(previous)} />
    </div>
  );
}
