import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { Button } from '@mui/material';

import PopupCard from '../components/PopupCard';
import { LIBRARIES } from '../libraries/libraries';
import { TOOLBAR_BUTTON_SX } from '../theme';

const GAME_SX = { ...TOOLBAR_BUTTON_SX, color: 'text.primary', justifyContent: 'space-between' };

export default function SelectGameCard({ name, onCancel, onSelect }) {
  return (
    <PopupCard
      actions={LIBRARIES.map((library) => (
        <Button color='inherit' endIcon={<ChevronRightIcon />} key={library.key} onClick={() => onSelect(library)} sx={GAME_SX}>{library.gameLabel}</Button>
      ))}
      fileName={name}
      onCancel={onCancel}
      title='Select the game'
    >
      The game could not be detected from this file.
    </PopupCard>
  );
}
