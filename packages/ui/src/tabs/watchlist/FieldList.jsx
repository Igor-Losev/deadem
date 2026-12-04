import CloseIcon from '@mui/icons-material/Close';

import ActionButton from '../../components/ActionButton';
import ListRow from '../../components/ListRow';
import * as shared from '../../shared.styles';
import * as diff from '../diff/diff.styles';
import formatValue from '../diff/formatValue';

import * as styles from './FieldList.styles';

export default function FieldList({ fields, onRemove, onSelect, selectedId, values }) {
  return fields.map((field, index) => (
    <ListRow key={field.id} onClick={() => onSelect(field.id)} selected={field.id === selectedId} style={styles.row}>
      <div style={styles.field}>
        <div style={styles.key} title={field.key}>{field.key}</div>
        <div style={shared.ellipsis}>
          <span style={diff.className}>{field.className}</span> <span style={diff.index}>index={field.index}</span>
        </div>
      </div>
      <span style={styles.value}>{formatValue(values[index])}</span>
      <ActionButton
        icon={CloseIcon}
        onClick={(event) => {
          event.stopPropagation();
          onRemove(field);
        }}
        title='Remove'
      />
    </ListRow>
  ));
}
