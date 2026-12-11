import CloseIcon from '@mui/icons-material/Close';

import ActionButton from '../../components/ActionButton';
import ListRow from '../../components/ListRow';
import * as shared from '../../theme/shared.styles';
import { FONT_MONO, FONT_SIZE } from '../../theme/tokens';
import { formatValue } from '../values';

export default function FieldList({ fields, onRemove, onSelect, selectedId, values }) {
  return fields.map((field, index) => (
    <ListRow key={field.id} onClick={() => onSelect(field.id)} selected={field.id === selectedId} style={styles.row}>
      <div style={styles.field}>
        <div style={styles.key} title={field.key}>{field.key}</div>
        <div style={shared.ellipsis}>
          <span style={shared.entityClassName}>{field.className}</span> <span style={shared.entityIndex}>index={field.index}</span>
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

const baseKey = { ...shared.ellipsis, fontFamily: FONT_MONO, fontSize: FONT_SIZE.sm };

const styles = {
  row: { alignItems: 'center', display: 'flex', gap: 8, padding: '6px 8px 6px 12px' },
  field: { flex: 1, minWidth: 0 },
  key: baseKey,
  value: { ...baseKey, ...shared.value.number, maxWidth: '40%' }
};
