import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { Box, Button, InputAdornment, MenuItem, Paper, TextField } from '@mui/material';
import { useState } from 'react';

import PopupHeader from '../../components/PopupHeader';
import TeamDot from '../../components/TeamDot';
import { getTeamPlayers, TEAMS } from '../../games/teams';
import { formatTime } from '../../player/formatTime';
import * as shared from '../../shared.styles';

import * as styles from './ClipPanel.styles';
import saveFile from './saveFile';
import useCutter from './useCutter';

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
          input: { endAdornment: <InputAdornment disableTypography position='end' sx={styles.time}>{formatTime(value * tickInterval)}</InputAdornment> }
        }}
        value={value}
      />

      <Button color='inherit' onClick={() => onChange(Math.max(tickStore.getCurrent(), 0))} sx={shared.toolbarButton} title='Use the current tick'>Current</Button>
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
        sx={styles.camera}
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

export default function ClipPanel({ clip, demoFile, onChange, onClose, tickInterval, tracks }) {
  const { blob, library, name, player } = demoFile;
  const { ticks, tickStore } = player;

  const cutClip = useCutter(blob, library);

  const [cutting, setCutting] = useState(false);
  const [error, setError] = useState(null);

  const { from, to } = clip;
  const downloadLabel = from < to ? `Download ${Math.round((to - from) * tickInterval)} s` : 'To must be after From';

  const handleDownload = async () => {
    setCutting(true);
    setError(null);

    try {
      saveFile(await cutClip({ from, slot: clip.slot, to }), `${name.replace(/\.dem$/i, '')}-${from}-${to}.dem`);
    } catch (cutError) {
      setError(cutError.message);
    }

    setCutting(false);
  };

  return (
    <Paper elevation={0} sx={styles.panel}>
      <PopupHeader badge='Experimental' onClose={onClose} title='Clip' />

      <Box sx={styles.fields}>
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

        <Box sx={styles.note}>
          <InfoOutlinedIcon color='primary' fontSize='small' />
          Tip: start a few seconds before the moment and end a few seconds after.
        </Box>

        {error !== null && <Box sx={styles.error}>{error}</Box>}
      </Box>

      <Box sx={shared.popupFooter}>
        <Button color='secondary' disableElevation disabled={from >= to || cutting} onClick={handleDownload} variant='contained'>
          {cutting ? 'Cutting…' : downloadLabel}
        </Button>
      </Box>
    </Paper>
  );
}
