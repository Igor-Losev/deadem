import BuildOutlinedIcon from '@mui/icons-material/BuildOutlined';
import DnsOutlinedIcon from '@mui/icons-material/DnsOutlined';
import MemoryOutlinedIcon from '@mui/icons-material/MemoryOutlined';
import VideocamOutlinedIcon from '@mui/icons-material/VideocamOutlined';
import { Box } from '@mui/material';

import InfoCard from './InfoCard';
import * as styles from './InfoExplorer.styles';
import * as labels from './labels';
import Overview from './Overview';

function getParserState(demo) {
  return { ...demo.getStats(), stringTables: demo.stringTableContainer.size, userCommandSlots: demo.getUserCommands().length };
}

export default function InfoExplorer({ demoFile }) {
  const { name, player } = demoFile;

  const demo = player.getDemo();
  const recording = { ...player.fileHeader, fileName: name, firstTick: player.ticks.first };

  return (
    <Box sx={styles.layout}>
      <Overview demoFile={demoFile} />

      <Box sx={styles.cards}>
        <InfoCard data={recording} icon={VideocamOutlinedIcon} labels={labels.RECORDING} title='Recording' />
        <InfoCard data={player.fileHeader} icon={BuildOutlinedIcon} labels={labels.BUILD} title='Build' />
        <InfoCard data={demo.server} icon={DnsOutlinedIcon} labels={labels.SERVER} title='Server' />
        <InfoCard data={getParserState(demo)} icon={MemoryOutlinedIcon} labels={labels.PARSER_STATE} title='Parser State' />
      </Box>
    </Box>
  );
}
