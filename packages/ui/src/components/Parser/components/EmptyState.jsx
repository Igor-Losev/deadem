import { Box, Typography } from '@mui/material';

import { FONT_SIZE } from './../theme';

export default function EmptyState({ icon, text }) {
  return (
    <Box display='flex' flexDirection='column' alignItems='center' justifyContent='center' gap={1} flex={1} minHeight={140} width='100%'>
      {icon}
      <Typography color='text.disabled' fontSize={FONT_SIZE.lg}>{text}</Typography>
    </Box>
  );
}
