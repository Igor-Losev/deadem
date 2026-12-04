import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { Box, Button, InputAdornment, MenuItem, Paper, TextField } from '@mui/material';

import PopupHeader from '../../components/PopupHeader';
import TeamDot from '../../components/TeamDot';
import { getTeamPlayers, TEAMS } from '../../games/teams';
import { formatTime } from '../../player/formatTime';
import * as shared from '../../shared.styles';

import * as styles from './ClipPanel.styles';
import useCutter from './useCutter';

function TickField({ label, onChange, player: { ticks: { interval, last }, tickStore }, value }) {
  return (
    <>
      {label}

      <TextField
        onChange={({ target }) => onChange(Math.min(Number(target.value.replace(/\D/g, '')), last))}
        onFocus={({ target }) => target.select()}
        size='small'
        slotProps={{
          htmlInput: { 'aria-label': label },
          input: { endAdornment: <InputAdornment disableTypography position='end' sx={styles.time}>{formatTime(value * interval)}</InputAdornment> }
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
        {TEAMS.flatMap(({ team }) => getTeamPlayers(tracks, team)).map(({ key, name, slot: playerSlot, team }) => (
          <MenuItem dense key={key} value={playerSlot}>
            <TeamDot team={team} />
            {name}
          </MenuItem>
        ))}
      </TextField>
    </>
  );
}

export default function ClipPanel({ clip, demoFile, onChange, onClose, tracks }) {
  const { player } = demoFile;
  const { from, slot, to } = clip;

  const { cutting, download, error } = useCutter(demoFile);

  const downloadLabel = from < to ? `Download ${Math.round((to - from) * player.ticks.interval)} s` : 'To must be after From';

  return (
    <Paper elevation={0} sx={styles.panel}>
      <PopupHeader badge='Experimental' onClose={onClose} title='Clip' />

      <Box sx={styles.fields}>
        <TickField label='From' onChange={(tick) => onChange({ ...clip, from: tick })} player={player} value={from} />
        <TickField label='To' onChange={(tick) => onChange({ ...clip, to: tick })} player={player} value={to} />
        <CameraField onChange={(playerSlot) => onChange({ ...clip, slot: playerSlot })} slot={slot} tracks={tracks} />

        <Box sx={styles.note}>
          <InfoOutlinedIcon color='primary' fontSize='small' />
          Tip: start a few seconds before the moment and end a few seconds after.
        </Box>

        {error !== null && <Box sx={styles.error}>{error}</Box>}
      </Box>

      <Box sx={shared.popupFooter}>
        <Button color='secondary' disabled={from >= to || cutting} disableElevation onClick={() => download(clip)} variant='contained'>
          {cutting ? 'Cutting…' : downloadLabel}
        </Button>
      </Box>
    </Paper>
  );
}
