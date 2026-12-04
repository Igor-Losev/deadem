import FilterListIcon from '@mui/icons-material/FilterList';
import { Box, Button, ClickAwayListener, Paper, SvgIcon, Typography } from '@mui/material';
import { useState } from 'react';

import * as styles from './EventFilter.styles';
import { EVENT_TYPES } from './eventTypes';
import PlayerFilter from './PlayerFilter';

export default function EventFilter({ hiddenTypes, onSelectionChange, onTypeToggle, selection, tracks }) {
  const [open, setOpen] = useState(false);

  const types = Object.keys(EVENT_TYPES).filter((type) => tracks.some((track) => track.type === type));
  const playerTypes = types.filter((type) => !hiddenTypes.includes(type) && tracks.some((track) => track.type === type && track.team !== undefined));

  const handleClosed = () => setOpen(false);

  return (
    <ClickAwayListener onClickAway={handleClosed}>
      <div onKeyDown={({ key }) => key === 'Escape' && handleClosed()}>
        <Button color='inherit' disabled={tracks.length === 0} onClick={() => setOpen(!open)} startIcon={<FilterListIcon />} sx={styles.button}>
          <Typography component='span' noWrap variant='inherit'>{playerTypes.length > 0 ? `Events: ${selection.name}` : 'Events'}</Typography>
        </Button>

        {open && (
          <Paper elevation={0} sx={styles.panel}>
            {playerTypes.length > 0 && <PlayerFilter onChange={onSelectionChange} selection={selection} tracks={tracks} types={playerTypes} />}

            <Box sx={styles.types}>
              {types.map((type) => {
                const { color, icon, title } = EVENT_TYPES[type];
                const visible = !hiddenTypes.includes(type);

                return (
                  <Button aria-pressed={visible} color='inherit' key={type} onClick={() => onTypeToggle(type)} sx={visible ? styles.visibleType : styles.type}>
                    <SvgIcon htmlColor={visible ? color : undefined} sx={styles.icon}><path d={icon} /></SvgIcon>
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
