import ManageSearchIcon from '@mui/icons-material/ManageSearch';
import { IconButton, TableCell, TableRow } from '@mui/material';
import { useState } from 'react';

import RowCells from '../../components/RowCells';

import MessageGrid from './MessageGrid';
import MessageSummary from './MessageSummary';
import * as styles from './PacketRow.styles';
import { countMessages } from './packets';

export default function PacketRow({ columns, hasDiff, onDiffOpen, onPacketOpen, onTabOpen, packet, query }) {
  const [ expanded, setExpanded ] = useState(false);

  const messages = countMessages(packet);
  const expandable = messages.length > 0;

  const handleInspectClicked = (event) => {
    event.stopPropagation();
    onPacketOpen(packet);
  };

  return (
    <>
      <TableRow
        className={expanded ? 'expanded' : undefined}
        hover={expandable}
        onClick={expandable ? () => setExpanded(!expanded) : undefined}
        sx={expandable ? styles.row : undefined}
      >
        <RowCells columns={columns} row={packet} />
        <TableCell sx={styles.messages}><MessageSummary expanded={expanded} messages={messages} query={query} /></TableCell>
        <TableCell align='center'>
          <IconButton onClick={handleInspectClicked} sx={styles.inspectButton}><ManageSearchIcon fontSize='small' /></IconButton>
        </TableCell>
      </TableRow>

      {expanded && (
        <TableRow>
          <TableCell colSpan={columns.length + 2} sx={styles.details}>
            <MessageGrid hasDiff={hasDiff} messages={messages} onDiffOpen={onDiffOpen} onTabOpen={onTabOpen} />
          </TableCell>
        </TableRow>
      )}
    </>
  );
}
