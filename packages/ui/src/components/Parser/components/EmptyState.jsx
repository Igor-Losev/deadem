import { Box, Typography } from '@mui/material';

import { FONT_SIZE, ICON_SIZE } from './../theme';

export default function EmptyState({ icon: Icon = null, text }) {
  return (
    <Box display='flex' flexDirection='column' alignItems='center' justifyContent='center' gap={1} flex={1} minHeight={140} width='100%'>
      {Icon !== null && <Icon sx={{ color: 'text.disabled', fontSize: ICON_SIZE.xl }} />}
      <Typography color='text.tertiary' fontSize={FONT_SIZE.md}>{text}</Typography>
    </Box>
  );
}
