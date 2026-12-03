import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { Box, Button, InputAdornment, MenuItem, Paper, TextField, Typography } from '@mui/material';
import { useState } from 'react';

import useCutter from '../../hooks/useCutter';
import saveFile from '../../saveFile';
import { COLORS, FONT_SIZE, ICON_SIZE, LINK_BUTTON_SX, POPUP_SX } from '../../theme';

import { getClipRange } from './clip';
import { formatTime } from './formatTime';
import TeamDot from './TeamDot';
import { getTeamPlayers, TEAMS } from './teams';

const PANEL_SX = { ...POPUP_SX, bottom: 'calc(100% + 8px)', position: 'absolute', right: 0, width: 320 };
const NOTE_SX = { display: 'flex', gap: 1 };
const RANGE_SX = { display: 'grid', gap: 1.5, gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' };
const LABEL_SX = { display: 'flex', justifyContent: 'space-between', mb: 0.5 };
const CAMERA_SX = { alignItems: 'center', display: 'flex', gap: 1.5 };
const ACTIONS_SX = { display: 'flex', gap: 1, justifyContent: 'flex-end' };
const TIME_SX = { color: 'text.tertiary', fontSize: FONT_SIZE.md };

function TickField({ label, onChange, onCommit, tickInterval, tickStore, value }) {
  return (
    <div>
      <Box sx={LABEL_SX}>
        {label}
        <Box component='button' onClick={() => onCommit(Math.max(tickStore.getCurrent(), 0))} sx={LINK_BUTTON_SX} type='button'>Current tick</Box>
      </Box>

      <TextField
        fullWidth
        onBlur={() => onCommit(value)}
        onChange={(event) => onChange(Number(event.target.value.replace(/\D/g, '')))}
        onFocus={(event) => event.target.select()}
        size='small'
        slotProps={{
          htmlInput: { 'aria-label': label },
          input: { endAdornment: <InputAdornment disableTypography position='end' sx={TIME_SX}>{formatTime(value * tickInterval)}</InputAdornment> }
        }}
        value={value}
      />
    </div>
  );
}

function CameraField({ onChange, slot, tracks }) {
  return (
    <Box sx={CAMERA_SX}>
      Camera

      <TextField
        fullWidth
        onChange={({ target: { value } }) => onChange(value === '' ? null : value)}
        select
        size='small'
        slotProps={{ select: { displayEmpty: true, inputProps: { 'aria-label': 'Camera' } } }}
        value={slot ?? ''}
      >
        <MenuItem dense value=''>Game default</MenuItem>
        {TEAMS.flatMap(({ team }) => getTeamPlayers(tracks, team)).map((player) => (
          <MenuItem dense key={player.key} value={player.slot}>
            <TeamDot team={player.team} />
            {player.name}
          </MenuItem>
        ))}
      </TextField>
    </Box>
  );
}

export default function ClipPanel({ blob, clip, fileName, library, onChange, onClose, tickInterval, ticks, tickStore, tracks }) {
  const cutClip = useCutter(blob, library);

  const [cutting, setCutting] = useState(false);
  const [error, setError] = useState(null);

  const { from, to } = getClipRange(clip, ticks);
  const seconds = Math.round((to - from) * tickInterval);

  const handleCommitted = (nextClip) => onChange({ ...nextClip, ...getClipRange(nextClip, ticks) });

  const handleDownload = async () => {
    setCutting(true);
    setError(null);

    try {
      saveFile(await cutClip({ from, slot: clip.slot, to }), `${fileName.replace(/\.dem$/i, '')}-${from}-${to}.dem`);
    } catch (cutError) {
      setError(cutError.message);
    }

    setCutting(false);
  };

  return (
    <Paper elevation={0} sx={PANEL_SX}>
      <Box sx={NOTE_SX}>
        <InfoOutlinedIcon sx={{ color: COLORS.accent, fontSize: ICON_SIZE.md }} />
        Experimental. Start a few seconds before the moment and end a few seconds after.
      </Box>

      <Box sx={RANGE_SX}>
        <TickField
          label='From'
          onChange={(tick) => onChange({ ...clip, from: tick })}
          onCommit={(tick) => handleCommitted({ ...clip, from: tick })}
          tickInterval={tickInterval}
          tickStore={tickStore}
          value={clip.from}
        />
        <TickField
          label='To'
          onChange={(tick) => onChange({ ...clip, to: tick })}
          onCommit={(tick) => handleCommitted({ ...clip, to: tick })}
          tickInterval={tickInterval}
          tickStore={tickStore}
          value={clip.to}
        />
      </Box>

      <CameraField onChange={(slot) => onChange({ ...clip, slot })} slot={clip.slot} tracks={tracks} />

      {error !== null && <Typography color='error' fontSize={FONT_SIZE.md}>{error}</Typography>}

      <Box sx={ACTIONS_SX}>
        <Button color='inherit' onClick={onClose}>Close</Button>
        <Button color='secondary' disableElevation disabled={from === to || cutting} onClick={handleDownload} variant='contained'>
          {cutting ? 'Cutting…' : `Download ${seconds} s`}
        </Button>
      </Box>
    </Paper>
  );
}
