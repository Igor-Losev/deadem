import DownloadIcon from '@mui/icons-material/Download';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import { Box, IconButton, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TableSortLabel, Tooltip, Typography } from '@mui/material';
import { useMemo, useState } from 'react';
import DemoFile from '@deademx/examples-common/data/DemoFile.js';

import * as styles from './Library.styles';
import OpenDemoModal from './OpenDemoModal';

const FILES = DemoFile.getAll().reverse();

function getDemoFilePath(file) {
  return `/demos/${file.game.code}/${file.getFileName()}`;
}

function getDemoFileUrl(file) {
  return `https://deadem.com${getDemoFilePath(file)}`;
}

function getIsReplay(file) {
  return file.source.code === 'REPLAY';
}

function formatSize(bytes) {
  if (!bytes) {
    return '-';
  }

  return `${(bytes / 1024 / 1024).toFixed(0)} MB`;
}

function getGameBuildSortValue(file) {
  if (typeof file.gameBuild === 'number') {
    return `0:${file.gameBuild.toString().padStart(10, '0')}`;
  }

  if (typeof file.gameBuild === 'string') {
    return `1:${file.gameBuild}`;
  }

  return '2:';
}

function getMatchSortValue(file) {
  const match = file.meta?.match;

  if (match) {
    return `${match.team1} vs ${match.team2}`;
  }

  return file.id.toString();
}

function renderMatch(file) {
  const match = file.meta?.match;

  if (!match) {
    return file.id;
  }

  const subtitleParts = [];

  if (match.mapNumber) {
    subtitleParts.push(`m${match.mapNumber}`);
  }

  if (match.map) {
    subtitleParts.push(match.map);
  }

  if (match.event) {
    subtitleParts.push(match.event);
  }

  const subtitle = subtitleParts.join(' · ');
  const title = `${match.team1} vs ${match.team2}`;

  return (
    <Box sx={styles.match}>
      <span>{title}</span>
      {subtitle && <Typography color='text.secondary' component='span' variant='caption'>{subtitle}</Typography>}
    </Box>
  );
}

const COLUMNS = [
  { key: 'id', label: 'Match', getValue: (file) => getMatchSortValue(file), renderValue: (file) => renderMatch(file) },
  { key: 'game', label: 'Game', getValue: (file) => file.game.code, renderValue: (file) => file.game.code.toUpperCase() },
  { key: 'gameBuild', label: 'Build', getValue: (file) => getGameBuildSortValue(file), renderValue: (file) => file.gameBuild ?? '-' },
  { key: 'source', label: 'Source', getValue: (file) => file.source.code, renderValue: (file) => file.source.code },
  { key: 'date', label: 'Date', getValue: (file) => file.meta?.date ?? '', renderValue: (file) => file.meta?.date ?? '-', sx: styles.date },
  { key: 'mode', label: 'Mode', getValue: (file) => file.meta?.mode ?? 'Normal', renderValue: (file) => file.meta?.mode ?? 'Normal' },
  { key: 'size', label: 'Size', getValue: (file) => file.meta?.size ?? -1, renderValue: (file) => formatSize(file.meta?.size) }
];

export default function Library({ onDemoOpen }) {
  const [sortBy, setSortBy] = useState('date');
  const [pendingFile, setPendingFile] = useState(null);
  const [sortDirection, setSortDirection] = useState('desc');

  const files = useMemo(() => {
    const column = COLUMNS.find((item) => item.key === sortBy) ?? COLUMNS[0];
    const direction = sortDirection === 'asc' ? 1 : -1;

    return [...FILES].sort((left, right) => {
      const leftValue = column.getValue(left);
      const rightValue = column.getValue(right);

      if (leftValue < rightValue) {
        return -1 * direction;
      }

      if (leftValue > rightValue) {
        return 1 * direction;
      }

      return String(right.id).localeCompare(String(left.id));
    });
  }, [sortBy, sortDirection]);

  const handleSort = (columnKey) => {
    if (sortBy === columnKey) {
      setSortDirection((current) => current === 'asc' ? 'desc' : 'asc');
      return;
    }

    setSortBy(columnKey);
    setSortDirection(columnKey === 'date' ? 'desc' : 'asc');
  };

  const handleOpenConfirmed = () => {
    onDemoOpen(getDemoFilePath(pendingFile), pendingFile.getFileName());
    setPendingFile(null);
  };

  return (
    <TableContainer>
      <Table stickyHeader size='small'>
        <TableHead>
          <TableRow>
            <TableCell>#</TableCell>
            {COLUMNS.map((column) => (
              <TableCell
                key={column.key}
                sortDirection={sortBy === column.key ? sortDirection : false}
                sx={column.sx}
              >
                <TableSortLabel
                  active={sortBy === column.key}
                  direction={sortBy === column.key ? sortDirection : 'asc'}
                  onClick={() => handleSort(column.key)}
                >
                  {column.label}
                </TableSortLabel>
              </TableCell>
            ))}
            <TableCell align='center'>Actions</TableCell>
          </TableRow>
        </TableHead>

        <TableBody>
          {files.map((file, index) => (
            <TableRow key={`${file.id}-${file.source.code}`} sx={styles.row}>
              <TableCell sx={styles.position}>{index + 1}</TableCell>
              {COLUMNS.map((column) => (
                <TableCell key={column.key} sx={column.sx}>
                  {column.renderValue ? column.renderValue(file) : column.getValue(file)}
                </TableCell>
              ))}
              <TableCell align='center' sx={styles.actions}>
                <Tooltip title={getIsReplay(file) ? 'Open' : 'The player opens replays only'} arrow>
                  <span>
                    <IconButton
                      disabled={!getIsReplay(file)}
                      onClick={() => setPendingFile(file)}
                      size='small'
                    >
                      <PlayArrowIcon fontSize='small' />
                    </IconButton>
                  </span>
                </Tooltip>
                <Tooltip title='Download .dem file' arrow>
                  <IconButton
                    href={getDemoFileUrl(file)}
                    size='small'
                    target='_blank'
                  >
                    <DownloadIcon fontSize='small' />
                  </IconButton>
                </Tooltip>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {pendingFile !== null && (
        <OpenDemoModal
          name={pendingFile.getFileName()}
          onClose={() => setPendingFile(null)}
          onConfirm={handleOpenConfirmed}
          size={formatSize(pendingFile.meta?.size)}
        />
      )}
    </TableContainer>
  );
}
