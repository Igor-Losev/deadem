import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { Box, Button, InputAdornment, MenuItem, Paper, TextField } from '@mui/material';

import PopupHeader from '../../components/PopupHeader';
import { getTeamPlayers, TEAMS } from '../../games/teams';
import { formatTime } from '../../player/player';
import * as shared from '../../theme/shared.styles';
import { FONT_SIZE } from '../../theme/tokens';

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
        {TEAMS.flatMap(({ team }) => getTeamPlayers(tracks, team)).map(({ key, name, slot: playerSlot }) => (
          <MenuItem dense key={key} value={playerSlot}>{name}</MenuItem>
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
      <PopupHeader onClose={onClose} title='Clip' />

      <Box sx={styles.fields}>
        <TickField label='From' onChange={(tick) => onChange({ ...clip, from: tick })} player={player} value={from} />
        <TickField label='To' onChange={(tick) => onChange({ ...clip, to: tick })} player={player} value={to} />
        <CameraField onChange={(playerSlot) => onChange({ ...clip, slot: playerSlot })} slot={slot} tracks={tracks} />

        <Box sx={styles.note}>
          <InfoOutlinedIcon color='primary' fontSize='small' />
          This is an experimental feature. The clip is a demo file to watch in the game.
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

const styles = {
  panel: { ...shared.popup, ...shared.barPanel, right: '-1px' },
  fields: { alignItems: 'center', display: 'grid', gap: 1, gridTemplateColumns: 'auto minmax(0, 1fr) auto', p: 1.5 },
  camera: { gridColumn: 'span 2' },
  note: { display: 'flex', gap: 1, gridColumn: '1 / -1', mt: 0.5 },
  error: { color: 'error.main', gridColumn: '1 / -1' },
  time: { color: 'text.tertiary', fontSize: FONT_SIZE.md }
};
