import DownloadIcon from '@mui/icons-material/Download';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import { IconButton, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tooltip } from '@mui/material';
import { useState } from 'react';
import DemoFile from '@deademx/examples-common/demos/DemoFile.js';

import HeaderCells from '../components/HeaderCells';
import Navigation from '../components/Navigation';
import RowCells from '../components/RowCells';
import useSort from '../components/useSort';
import { GAMES } from '../games/games';
import { ROW_COLORS } from '../theme/tokens';

import formatMegabytes from './formatMegabytes';
import MatchName from './MatchName';
import OpenDemoModal from './OpenDemoModal';

const styles = {
  actions: { whiteSpace: 'nowrap', width: 88 },
  detail: { whiteSpace: 'nowrap' },
  match: { width: '100%' },
  row: { '&:hover': { backgroundColor: ROW_COLORS.hover } },
  position: { color: 'text.secondary', width: 40 }
};

const TOURNAMENT_FILES = DemoFile.getAll().filter(({ meta }) => meta?.match);

const SORTED_GAMES = [ ...GAMES ].sort((left, right) => left.name.localeCompare(right.name));
const TABS = SORTED_GAMES.map(({ code, name }) => ({ key: `library-${code}`, label: name }));

const COLUMNS = [
  { getValue: getMatchName, header: 'Match', render: ({ meta }) => <MatchName match={meta.match} />, sx: styles.match },
  { getValue: ({ gameBuild }) => String(gameBuild ?? ''), header: 'Build', render: ({ gameBuild }) => gameBuild ?? '-', sx: styles.detail },
  { descending: true, getValue: ({ meta }) => meta.date, header: 'Date', sx: styles.detail },
  { getValue: ({ meta }) => meta.size, header: 'Size', render: getSize, sx: styles.detail }
];

function getMatchName({ meta: { match } }) {
  return `${match.team1} vs ${match.team2}`;
}

function getPath(file) {
  return `/demos/${file.game.code}/${file.getFileName()}`;
}

function getSize({ meta }) {
  return `${formatMegabytes(meta.size)} MB`;
}

function Actions({ file, onOpen }) {
  return (
    <>
      <Tooltip arrow title='Open'>
        <IconButton onClick={onOpen} size='small'><PlayArrowIcon fontSize='small' /></IconButton>
      </Tooltip>
      <Tooltip arrow title='Download .dem file'>
        <IconButton href={`https://deadem.com${getPath(file)}`} size='small' target='_blank'><DownloadIcon fontSize='small' /></IconButton>
      </Tooltip>
    </>
  );
}

export default function Library({ onDemoOpen }) {
  const [ gameIndex, setGameIndex ] = useState(0);
  const [ pendingFile, setPendingFile ] = useState(null);

  const { sort, sortedRows } = useSort(TOURNAMENT_FILES, COLUMNS, 'Date');

  const { code } = SORTED_GAMES[gameIndex];
  const files = sortedRows.filter(({ game }) => game.code === code);

  const handleOpenConfirmed = () => {
    onDemoOpen(getPath(pendingFile), pendingFile.getFileName());
    setPendingFile(null);
  };

  return (
    <>
      <Navigation active={gameIndex} dense onChange={(event, index) => setGameIndex(index)} tabs={TABS} />

      <TableContainer key={code}>
        <Table size='small' stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell>#</TableCell>
              <HeaderCells columns={COLUMNS} sort={sort} />
              <TableCell align='center'>Actions</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {files.map((file, index) => (
              <TableRow key={file.id} sx={styles.row}>
                <TableCell sx={styles.position}>{index + 1}</TableCell>
                <RowCells columns={COLUMNS} row={file} />
                <TableCell align='center' sx={styles.actions}><Actions file={file} onOpen={() => setPendingFile(file)} /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {pendingFile !== null && (
        <OpenDemoModal
          name={pendingFile.getFileName()}
          onClose={() => setPendingFile(null)}
          onConfirm={handleOpenConfirmed}
          size={getSize(pendingFile)}
        />
      )}
    </>
  );
}
