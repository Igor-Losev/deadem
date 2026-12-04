import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { Button } from '@mui/material';

import PopupCard from '../components/PopupCard';
import { LIBRARIES } from '../libraries/libraries';

import * as styles from './SelectGameCard.styles';

export default function SelectGameCard({ name, onCancel, onSelect }) {
  return (
    <PopupCard
      actions={LIBRARIES.map((library) => (
        <Button color='inherit' endIcon={<ChevronRightIcon />} key={library.key} onClick={() => onSelect(library)} sx={styles.game}>{library.gameLabel}</Button>
      ))}
      fileName={name}
      onCancel={onCancel}
      title='Select the game'
    >
      The game could not be detected from this file.
    </PopupCard>
  );
}
