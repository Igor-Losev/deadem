import FilterListIcon from '@mui/icons-material/FilterList';
import { Box, Button, ClickAwayListener, Paper, SvgIcon, Typography } from '@mui/material';
import { useState } from 'react';

import * as styles from './EventFilter.styles';
import { EVENT_TYPES } from './eventTypes';
import PlayerFilter from './PlayerFilter';

function TypeToggle({ onClick, type, visible }) {
  const { color, icon, title } = EVENT_TYPES[type];

  return (
    <Button aria-pressed={visible} color='inherit' onClick={onClick} sx={visible ? styles.visibleType : styles.type}>
      <SvgIcon htmlColor={visible ? color : undefined} sx={styles.icon}><path d={icon} /></SvgIcon>
      {title}
    </Button>
  );
}

export default function EventFilter({ filter: { hiddenTypes, selection, setSelection, toggleType }, tracks }) {
  const [ open, setOpen ] = useState(false);

  const types = Object.keys(EVENT_TYPES).filter((type) => tracks.some((track) => track.type === type && track.ticks.length > 0));
  const playerTypes = types.filter((type) => !hiddenTypes.includes(type) && tracks.some((track) => track.type === type && track.team !== undefined));

  return (
    <ClickAwayListener onClickAway={() => setOpen(false)}>
      <div onKeyDown={({ key }) => key === 'Escape' && setOpen(false)}>
        <Button color='inherit' disabled={types.length === 0} onClick={() => setOpen(!open)} startIcon={<FilterListIcon />} sx={styles.button}>
          <Typography component='span' noWrap variant='inherit'>{playerTypes.length > 0 ? `Events: ${selection.name}` : 'Events'}</Typography>
        </Button>

        {open && (
          <Paper elevation={0} sx={styles.panel}>
            {playerTypes.length > 0 && <PlayerFilter onChange={setSelection} selection={selection} tracks={tracks} types={playerTypes} />}

            <Box sx={styles.types}>
              {types.map((type) => <TypeToggle key={type} onClick={() => toggleType(type)} type={type} visible={!hiddenTypes.includes(type)} />)}
            </Box>
          </Paper>
        )}
      </div>
    </ClickAwayListener>
  );
}
