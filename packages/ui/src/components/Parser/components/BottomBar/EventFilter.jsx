import FilterListIcon from '@mui/icons-material/FilterList';
import { Box, Button, ClickAwayListener, Paper, SvgIcon, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { useState } from 'react';

import { EVENT_TYPES } from '../../eventTypes';
import { BAR_PANEL_SX, COLORS, ICON_SIZE, TOOLBAR_BUTTON_SX } from '../../theme';

import PlayerFilter from './PlayerFilter';

const BUTTON_SX = { ...TOOLBAR_BUTTON_SX, maxWidth: 200 };
const PANEL_SX = { ...BAR_PANEL_SX, left: '-1px', overflow: 'hidden' };
const TYPES_SX = { display: 'flex', gap: 1, p: 1.5 };
const TYPE_SX = { ...TOOLBAR_BUTTON_SX, flex: 1, gap: 0.75, px: 1 };
const VISIBLE_TYPE_SX = {
  ...TYPE_SX,
  backgroundColor: COLORS.accentBackground,
  borderColor: alpha(COLORS.accent, 0.34),
  color: 'text.primary',
  '&:hover': { backgroundColor: alpha(COLORS.accent, 0.17), borderColor: alpha(COLORS.accent, 0.45) }
};

export default function EventFilter({ hiddenTypes, onSelectionChange, onTypeToggle, selection, tracks }) {
  const [open, setOpen] = useState(false);

  const types = Object.keys(EVENT_TYPES).filter((type) => tracks.some((track) => track.type === type));
  const playerTypes = types.filter((type) => !hiddenTypes.includes(type) && tracks.some((track) => track.type === type && track.team !== undefined));

  const handleClosed = () => setOpen(false);

  return (
    <ClickAwayListener onClickAway={handleClosed}>
      <div onKeyDown={({ key }) => key === 'Escape' && handleClosed()}>
        <Button color='inherit' disabled={tracks.length === 0} onClick={() => setOpen(!open)} startIcon={<FilterListIcon />} sx={BUTTON_SX}>
          <Typography component='span' noWrap variant='inherit'>{playerTypes.length > 0 ? `Events: ${selection.name}` : 'Events'}</Typography>
        </Button>

        {open && (
          <Paper elevation={0} sx={PANEL_SX}>
            {playerTypes.length > 0 && <PlayerFilter onChange={onSelectionChange} selection={selection} tracks={tracks} types={playerTypes} />}

            <Box sx={TYPES_SX}>
              {types.map((type) => {
                const { color, icon, title } = EVENT_TYPES[type];
                const visible = !hiddenTypes.includes(type);

                return (
                  <Button aria-pressed={visible} color='inherit' key={type} onClick={() => onTypeToggle(type)} sx={visible ? VISIBLE_TYPE_SX : TYPE_SX}>
                    <SvgIcon sx={{ color: visible ? color : 'inherit', fontSize: ICON_SIZE.sm }}><path d={icon} /></SvgIcon>
                    {title}
                  </Button>
                );
              })}
            </Box>
          </Paper>
        )}
      </div>
    </ClickAwayListener>
  );
}
