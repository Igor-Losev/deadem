import ListRow from '../../components/ListRow';
import * as shared from '../../shared.styles';
import formatValue from '../formatValue';

import Change from './Change';
import * as styles from './diff.styles';

export default function FieldChange({ change: { name, next, previous, type } }) {
  return (
    <ListRow style={styles.row}>
      <span style={styles.key}>{name}</span>
      {type !== undefined && <span style={shared.typeBadge}>{type}</span>}
      <span style={styles.change}><Change next={formatValue(next)} previous={previous === undefined ? null : formatValue(previous)} /></span>
    </ListRow>
  );
}
