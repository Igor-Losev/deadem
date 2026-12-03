import { mdiCrosshairs, mdiNumeric1Box, mdiSkull } from '@mdi/js';
import { blueGrey, green, red } from '@mui/material/colors';

export const EVENT_TYPES = {
  kill: { color: green[400], getLabel: ({ name }) => `${name}: kill`, icon: mdiCrosshairs, title: 'Kills' },
  death: { color: red[400], getLabel: ({ name }) => `${name}: death`, icon: mdiSkull, title: 'Deaths' },
  round: { color: blueGrey[200], getLabel: (track, number) => `Round ${number}`, icon: mdiNumeric1Box, numbered: true, title: 'Rounds' }
};
