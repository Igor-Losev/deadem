import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { Box, Button, InputAdornment, MenuItem, Paper, TextField } from '@mui/material';
import { useState } from 'react';

import PopupHeader from '../../components/PopupHeader';
import TeamDot from '../../components/TeamDot';
import { getTeamPlayers, TEAMS } from '../../games/teams';
import { formatTime } from '../../player/formatTime';
import { BAR_PANEL_SX, COLORS, FONT_SIZE, ICON_SIZE, POPUP_FOOTER_SX, POPUP_SX, TOOLBAR_BUTTON_SX } from '../../theme';

import saveFile from './saveFile';
import useCutter from './useCutter';

const PANEL_SX = { ...POPUP_SX, ...BAR_PANEL_SX, right: '-1px' };
const FIELDS_SX = { alignItems: 'center', display: 'grid', gap: 1, gridTemplateColumns: 'auto minmax(0, 1fr) auto', p: 1.5 };
const CAMERA_SX = { gridColumn: 'span 2' };
const NOTE_SX = { display: 'flex', gap: 1, gridColumn: '1 / -1', mt: 0.5 };
const ERROR_SX = { color: 'error.main', gridColumn: '1 / -1' };
const TIME_SX = { color: 'text.tertiary', fontSize: FONT_SIZE.md };

function TickField({ label, lastTick, onChange, tickInterval, tickStore, value }) {
  return (
    <>
      {label}

      <TextField
        onChange={(event) => onChange(Math.min(Number(event.target.value.replace(/\D/g, '')), lastTick))}
        onFocus={(event) => event.target.select()}
        size='small'
        slotProps={{
          htmlInput: { 'aria-label': label },
          input: { endAdornment: <InputAdornment disableTypography position='end' sx={TIME_SX}>{formatTime(value * tickInterval)}</InputAdornment> }
        }}
        value={value}
      />

      <Button color='inherit' onClick={() => onChange(Math.max(tickStore.getCurrent(), 0))} sx={TOOLBAR_BUTTON_SX} title='Use the current tick'>Current</Button>
    </>
  );
}

function CameraField({ onChange, slot, tracks }) {
  return (
    <>
      Camera

      <TextField
        onChange={({ target: { value } }) => onChange(value === '' ? null : value)}
        select
        size='small'
        slotProps={{ select: { displayEmpty: true, inputProps: { 'aria-label': 'Camera' } } }}
        sx={CAMERA_SX}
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
    </>
  );
}

export default function ClipPanel({ blob, clip, fileName, library, onChange, onClose, tickInterval, ticks, tickStore, tracks }) {
  const cutClip = useCutter(blob, library);

  const [cutting, setCutting] = useState(false);
  const [error, setError] = useState(null);

  const { from, to } = clip;
  const downloadLabel = from < to ? `Download ${Math.round((to - from) * tickInterval)} s` : 'To must be after From';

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
      <PopupHeader badge='Experimental' onClose={onClose} title='Clip' />

      <Box sx={FIELDS_SX}>
        <TickField
          label='From'
          lastTick={ticks.last}
          onChange={(tick) => onChange({ ...clip, from: tick })}
          tickInterval={tickInterval}
          tickStore={tickStore}
          value={from}
        />
        <TickField
          label='To'
          lastTick={ticks.last}
          onChange={(tick) => onChange({ ...clip, to: tick })}
          tickInterval={tickInterval}
          tickStore={tickStore}
          value={to}
        />
        <CameraField onChange={(slot) => onChange({ ...clip, slot })} slot={clip.slot} tracks={tracks} />

        <Box sx={NOTE_SX}>
          <InfoOutlinedIcon sx={{ color: COLORS.accent, fontSize: ICON_SIZE.md }} />
          Tip: start a few seconds before the moment and end a few seconds after.
        </Box>

        {error !== null && <Box sx={ERROR_SX}>{error}</Box>}
      </Box>

      <Box sx={POPUP_FOOTER_SX}>
        <Button color='secondary' disableElevation disabled={from >= to || cutting} onClick={handleDownload} variant='contained'>
          {cutting ? 'Cutting…' : downloadLabel}
        </Button>
      </Box>
    </Paper>
  );
}
