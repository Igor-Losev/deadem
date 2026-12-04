import { Box } from '@mui/material';

import { formatTime } from '../../player/formatTime';

import * as styles from './InfoExplorer.styles';
import Widget from './Widget';

const PLAYBACK_LABELS = {
  fileName: 'File',
  duration: 'Duration',
  firstTick: 'First Tick',
  lastTick: 'Last Tick'
};

const RECORDING_LABELS = {
  mapName: 'Map',
  game: 'Game',
  gameDirectory: 'Game Directory',
  serverName: 'Server',
  clientName: 'Client',
  serverStartTick: 'Server Start Tick'
};

const BUILD_LABELS = {
  buildNum: 'Build',
  patchVersion: 'Patch',
  demoVersionName: 'Demo Version',
  demoVersionGuid: 'Demo GUID',
  demoFileStamp: 'File Stamp',
  fullpacketsVersion: 'Full Packets Version',
  addons: 'Addons',
  allowClientsideEntities: 'Client-side Entities',
  allowClientsideParticles: 'Client-side Particles'
};

const SERVER_LABELS = {
  maxClients: 'Max Clients',
  maxClasses: 'Max Classes',
  classIdSizeBits: 'Class ID Size (bits)',
  tickInterval: 'Tick Interval',
  tickRate: 'Tick Rate'
};

const PARSER_STATE_LABELS = {
  classes: 'Classes',
  serializers: 'Serializers',
  classBaselines: 'Class Baselines',
  entities: 'Entities',
  stringTables: 'String Tables',
  userCommandSlots: 'User Command Slots'
};

function getPlayback(demo, fileName, { first, last }) {
  return { duration: formatTime((last - first) * (demo.server?.tickInterval ?? 0)), fileName, firstTick: first, lastTick: last };
}

function getParserState(demo) {
  return { ...demo.getStats(), stringTables: demo.stringTableContainer.size, userCommandSlots: demo.getUserCommands().length };
}

export default function InfoExplorer({ demoFile: { name, player } }) {
  const demo = player.getDemo();

  return (
    <Box sx={styles.layout}>
      <Widget data={getPlayback(demo, name, player.ticks)} header='Playback' labels={PLAYBACK_LABELS} />
      <Widget data={player.fileHeader} header='Recording' labels={RECORDING_LABELS} />
      <Widget data={player.fileHeader} header='Build' labels={BUILD_LABELS} />
      <Widget data={demo.server} header='Server' labels={SERVER_LABELS} />
      <Widget data={getParserState(demo)} header='Parser State' labels={PARSER_STATE_LABELS} />
    </Box>
  );
}
