import { Box } from '@mui/material';

import * as shared from '../shared.styles';

import LoadingCard from './LoadingCard';
import SelectGameCard from './SelectGameCard';

export default function OpeningCard({ onCancel, onLibrarySelect, opening }) {
  const { loading, name } = opening;

  return (
    <Box sx={shared.screenCenter}>
      {loading === null
        ? <SelectGameCard name={name} onCancel={onCancel} onSelect={onLibrarySelect} />
        : <LoadingCard loading={loading} name={name} onCancel={onCancel} />}
    </Box>
  );
}
