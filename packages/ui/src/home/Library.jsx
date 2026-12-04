import DownloadIcon from '@mui/icons-material/Download';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import { IconButton, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tooltip } from '@mui/material';
import { useState } from 'react';
import DemoFile from '@deademx/examples-common/data/DemoFile.js';

import HeaderCells from '../components/HeaderCells';
import RowCells from '../components/RowCells';
import useSort from '../components/useSort';

import formatMegabytes from './formatMegabytes';
import * as styles from './Library.styles';
import MatchName from './MatchName';
import OpenDemoModal from './OpenDemoModal';

const FILES = DemoFile.getAll().sort((left, right) => String(right.id).localeCompare(String(left.id)));

const COLUMNS = [
  { getValue: getMatchName, header: 'Match', render: (file) => <MatchName file={file} /> },
  { getValue: ({ game }) => game.code.toUpperCase(), header: 'Game' },
  { getValue: ({ gameBuild }) => String(gameBuild ?? ''), header: 'Build', render: ({ gameBuild }) => gameBuild ?? '-' },
  { getValue: ({ source }) => source.code, header: 'Source' },
  { descending: true, getValue: ({ meta }) => meta?.date ?? '', header: 'Date', render: ({ meta }) => meta?.date ?? '-', sx: styles.date },
  { getValue: ({ meta }) => meta?.mode ?? 'Normal', header: 'Mode' },
  { getValue: ({ meta }) => meta?.size ?? 0, header: 'Size', render: getSize }
];

function getMatchName({ id, meta }) {
  return meta?.match ? `${meta.match.team1} vs ${meta.match.team2}` : String(id);
}

function getPath(file) {
  return `/demos/${file.game.code}/${file.getFileName()}`;
}

function getSize({ meta }) {
  return meta?.size ? `${formatMegabytes(meta.size)} MB` : '-';
}

function Actions({ file, onOpen }) {
  const isReplay = file.source.code === 'REPLAY';

  return (
    <>
      <Tooltip arrow title={isReplay ? 'Open' : 'The player opens replays only'}>
        <span>
          <IconButton disabled={!isReplay} onClick={onOpen} size='small'><PlayArrowIcon fontSize='small' /></IconButton>
        </span>
      </Tooltip>
      <Tooltip arrow title='Download .dem file'>
        <IconButton href={`https://deadem.com${getPath(file)}`} size='small' target='_blank'><DownloadIcon fontSize='small' /></IconButton>
      </Tooltip>
    </>
  );
}

export default function Library({ onDemoOpen }) {
  const [ pendingFile, setPendingFile ] = useState(null);

  const { sort, sortedRows } = useSort(FILES, COLUMNS, 'Date');

  const handleOpenConfirmed = () => {
    onDemoOpen(getPath(pendingFile), pendingFile.getFileName());
    setPendingFile(null);
  };

  return (
    <TableContainer>
      <Table size='small' stickyHeader>
        <TableHead>
          <TableRow>
            <TableCell>#</TableCell>
            <HeaderCells columns={COLUMNS} sort={sort} />
            <TableCell align='center'>Actions</TableCell>
          </TableRow>
        </TableHead>

        <TableBody>
          {sortedRows.map((file, index) => (
            <TableRow key={`${file.id}-${file.source.code}`} sx={styles.row}>
              <TableCell sx={styles.position}>{index + 1}</TableCell>
              <RowCells columns={COLUMNS} row={file} />
              <TableCell align='center' sx={styles.actions}><Actions file={file} onOpen={() => setPendingFile(file)} /></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {pendingFile !== null && (
        <OpenDemoModal
          name={pendingFile.getFileName()}
          onClose={() => setPendingFile(null)}
          onConfirm={handleOpenConfirmed}
          size={getSize(pendingFile)}
        />
      )}
    </TableContainer>
  );
}
