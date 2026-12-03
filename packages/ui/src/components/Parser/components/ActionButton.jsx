import { IconButton, Tooltip } from '@mui/material';

import { COLORS, ICON_SIZE } from './../theme';

const BUTTON_SX = { color: 'text.secondary', '&:hover': { color: 'text.primary' } };
const ACTIVE_BUTTON_SX = { color: COLORS.accent };

export default function ActionButton({ active = false, disabled = false, icon: Icon, iconSize = ICON_SIZE.sm, onClick, title }) {
  return (
    <Tooltip arrow title={title}>
      <IconButton aria-label={title} disabled={disabled} onClick={onClick} size='small' sx={active ? ACTIVE_BUTTON_SX : BUTTON_SX}>
        <Icon sx={{ fontSize: iconSize }} />
      </IconButton>
    </Tooltip>
  );
}
