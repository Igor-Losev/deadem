import { mdiCrosshairs, mdiSkull } from '@mdi/js';
import { green, red } from '@mui/material/colors';

export const EVENT_TYPES = {
  death: { color: red[400], icon: mdiSkull, label: 'death', playerOnly: true },
  kill: { color: green[400], icon: mdiCrosshairs, label: 'kill' }
};
