import FilterListIcon from '@mui/icons-material/FilterList';
import { Box, Button, Checkbox, Divider, FormControlLabel, Popover, SvgIcon, Typography } from '@mui/material';
import { useState } from 'react';

import { EVENT_TYPES } from '../../eventTypes';
import { FONT_SIZE, ICON_SIZE } from '../../theme';

import getSelectedTracks from './getSelectedTracks';
import PlayerFilter from './PlayerFilter';

const TIMELINE_OFFSET = -60;

const ANCHOR_ORIGIN = { horizontal: 'left', vertical: TIMELINE_OFFSET };
const TRANSFORM_ORIGIN = { horizontal: 'left', vertical: 'bottom' };

const BUTTON_SX = { fontSize: FONT_SIZE.md, maxWidth: 200, textTransform: 'none' };
const PANEL_SX = { p: 1.5, width: 360 };
const TYPES_SX = { columnGap: 3, display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', px: 1 };
const TYPE_SX = {
  mr: 0,
  '& .MuiFormControlLabel-label': { alignItems: 'center', display: 'flex', flex: 1, fontSize: FONT_SIZE.md, gap: 1 }
};
const COUNT_SX = { color: 'text.secondary', fontVariantNumeric: 'tabular-nums', ml: 'auto' };

function countEvents(tracks, type) {
  return tracks.reduce((count, track) => track.type === type ? count + track.ticks.length : count, 0);
}

export default function EventFilter({ hiddenTypes, onSelectionChange, onTypeToggle, selection, tracks }) {
  const [anchor, setAnchor] = useState(null);

  const selectedTracks = getSelectedTracks(tracks, selection);
  const types = Object.keys(EVENT_TYPES).filter((type) => tracks.some((track) => track.type === type));

  return (
    <>
      <Button
        color='inherit'
        disabled={tracks.length === 0}
        onClick={(event) => setAnchor(event.currentTarget)}
        startIcon={<FilterListIcon />}
        sx={BUTTON_SX}
      >
        <Typography component='span' noWrap variant='inherit'>Events: {selection.name}</Typography>
      </Button>

      <Popover anchorEl={anchor} anchorOrigin={ANCHOR_ORIGIN} onClose={() => setAnchor(null)} open={anchor !== null} transformOrigin={TRANSFORM_ORIGIN}>
        <Box sx={PANEL_SX}>
          <Box sx={TYPES_SX}>
            {types.map((type) => {
              const { color, icon, title } = EVENT_TYPES[type];

              return (
                <FormControlLabel
                  control={<Checkbox checked={!hiddenTypes.includes(type)} color='secondary' onChange={() => onTypeToggle(type)} size='small' />}
                  key={type}
                  label={
                    <>
                      <SvgIcon sx={{ color, fontSize: ICON_SIZE.sm }}><path d={icon} /></SvgIcon>
                      {title}
                      <Box component='span' sx={COUNT_SX}>{countEvents(selectedTracks, type)}</Box>
                    </>
                  }
                  sx={TYPE_SX}
                />
              );
            })}
          </Box>

          <Divider sx={{ my: 1 }} />

          <PlayerFilter onChange={onSelectionChange} selection={selection} tracks={tracks} />
        </Box>
      </Popover>
    </>
  );
}
