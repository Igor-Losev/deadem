import { Box } from '@mui/material';

import { formatTime } from './../BottomBar/formatTime';
import Widget, { formatValue } from './../Widget/Widget';

const CARD_COLUMN_WIDTH_PX = 340;
const CARD_GAP_PX = 24;

const LAYOUT_SX = { columnGap: `${CARD_GAP_PX}px`, columnWidth: `${CARD_COLUMN_WIDTH_PX}px`, p: 2 };
const CARD_SX = { breakInside: 'avoid', mb: `${CARD_GAP_PX}px` };

function formatFixedNumber(value, digits) {
  if (typeof value !== 'number') {
    return value;
  }

  return formatValue(Number(value.toFixed(digits)));
}

const PLAYBACK_COLUMNS = [
  { label: 'File', selector: (playback) => playback.fileName },
  { label: 'Duration', selector: (playback) => playback.duration },
  { label: 'First Tick', selector: (playback) => playback.firstTick },
  { label: 'Last Tick', selector: (playback) => playback.lastTick }
];

const RECORDING_COLUMNS = [
  { label: 'Map', selector: (header) => header.mapName },
  { label: 'Game', selector: (header) => header.game },
  { label: 'Game Directory', selector: (header) => header.gameDirectory },
  { label: 'Server', selector: (header) => header.serverName },
  { label: 'Client', selector: (header) => header.clientName },
  { label: 'Server Start Tick', selector: (header) => header.serverStartTick }
];

const BUILD_COLUMNS = [
  { label: 'Build', selector: (header) => header.buildNum },
  { label: 'Patch', selector: (header) => header.patchVersion },
  { label: 'Demo Version', selector: (header) => header.demoVersionName },
  { label: 'Demo GUID', selector: (header) => header.demoVersionGuid },
  { label: 'File Stamp', selector: (header) => header.demoFileStamp },
  { label: 'Full Packets Version', selector: (header) => header.fullpacketsVersion },
  { label: 'Addons', selector: (header) => header.addons },
  { label: 'Client-side Entities', selector: (header) => header.allowClientsideEntities },
  { label: 'Client-side Particles', selector: (header) => header.allowClientsideParticles }
];

const SERVER_COLUMNS = [
  { label: 'Max Clients', selector: (server) => server.maxClients },
  { label: 'Max Classes', selector: (server) => server.maxClasses },
  { label: 'Class ID Size (bits)', selector: (server) => server.classIdSizeBits },
  { label: 'Tick Interval', selector: (server) => server.tickInterval, format: (value) => formatFixedNumber(value, 5) },
  { label: 'Tick Rate', selector: (server) => server.tickRate }
];

const PARSER_STATE_COLUMNS = [
  { label: 'Classes', selector: (state) => state.classes },
  { label: 'Serializers', selector: (state) => state.serializers },
  { label: 'Class Baselines', selector: (state) => state.classBaselines },
  { label: 'Entities', selector: (state) => state.entities },
  { label: 'String Tables', selector: (state) => state.stringTables },
  { label: 'User Command Slots', selector: (state) => state.userCommandSlots }
];

function getPlayback(demo, fileName, ticks) {
  if (demo === null || ticks.last < ticks.first) {
    return null;
  }

  return {
    duration: formatTime((ticks.last - ticks.first) * demo.server.tickInterval),
    fileName,
    firstTick: ticks.first,
    lastTick: ticks.last
  };
}

function getParserState(demo) {
  if (demo === null) {
    return null;
  }

  return {
    ...demo.getStats(),
    stringTables: demo.stringTableContainer.size,
    userCommandSlots: demo.getUserCommands().length
  };
}

export default function InfoExplorer({ demo, fileHeader, fileName, ticks }) {
  const cards = [
    { columns: PLAYBACK_COLUMNS, data: getPlayback(demo, fileName, ticks), header: 'Playback' },
    { columns: RECORDING_COLUMNS, data: fileHeader, header: 'Recording' },
    { columns: BUILD_COLUMNS, data: fileHeader, header: 'Build' },
    { columns: SERVER_COLUMNS, data: demo?.server ?? null, header: 'Server' },
    { columns: PARSER_STATE_COLUMNS, data: getParserState(demo), header: 'Parser State' }
  ];

  return (
    <Box sx={LAYOUT_SX}>
      {cards.map((card) => (
        <Box key={card.header} sx={CARD_SX}>
          <Widget columns={card.columns} data={card.data} header={card.header} />
        </Box>
      ))}
    </Box>
  );
}
