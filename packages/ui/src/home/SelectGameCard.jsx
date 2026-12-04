import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { Button } from '@mui/material';

import PopupCard from '../components/PopupCard';
import { GAMES } from '../games/games';

import * as styles from './SelectGameCard.styles';

export default function SelectGameCard({ name, onCancel, onSelect }) {
  return (
    <PopupCard
      actions={GAMES.map((game) => (
        <Button color='inherit' endIcon={<ChevronRightIcon />} key={game.code} onClick={() => onSelect(game)} sx={styles.game}>{game.name}</Button>
      ))}
      fileName={name}
      onCancel={onCancel}
      title='Select the game'
    >
      The game could not be detected from this file.
    </PopupCard>
  );
}
