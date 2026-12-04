import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';
import { Box } from '@mui/material';
import { useDeferredValue, useState } from 'react';

import EmptyState from '../../components/EmptyState';
import FilterField from '../../components/FilterField';
import Navigation from '../../components/Navigation';
import PanelToolbar from '../../components/PanelToolbar';
import * as shared from '../../shared.styles';
import { TAB_LABELS } from '../tabLabels';

import * as styles from './DiffExplorer.styles';
import EntityDiff from './EntityDiff';
import StringTableDiff from './StringTableDiff';
import UserCommandDiff from './UserCommandDiff';

const MODES = {
  entities: { operations: [ 'CREATE', 'DELETE', 'LEAVE', 'UPDATE' ], placeholder: 'Filter by class, index or field...', unitLabel: 'FIELDS' },
  stringtables: { operations: [ 'CREATE', 'UPDATE' ], placeholder: 'Filter by table or key...', unitLabel: 'ENTRIES' },
  usercommands: { operations: [ ], placeholder: 'Filter by player, slot or field...' }
};

function ModeLabel({ diff, label }) {
  return (
    <span style={styles.modeLabel}>
      {label}
      <span style={shared.badge}>{diff.fullSnapshot ? 'full' : diff.eventCount}</span>
    </span>
  );
}

export default function DiffExplorer({ activeMode, demo, diff, onEntityOpen, onModeChange }) {
  const [filter, setFilter] = useState('');

  const deferredFilter = useDeferredValue(filter);

  if (diff.entities.tick < 0) {
    return <EmptyState icon={InboxOutlinedIcon} text='No changes at this tick. Press Play or move the timeline forward.' />;
  }

  const modes = [
    { diff: diff.entities, key: 'entities' },
    { diff: diff.stringTables, key: 'stringtables' }
  ];

  if (diff.userCommands !== null) {
    modes.push({ diff: diff.userCommands, key: 'usercommands' });
  }

  const activeIndex = Math.max(0, modes.findIndex((entry) => entry.key === activeMode));
  const { diff: modeDiff, key } = modes[activeIndex];
  const mode = MODES[key];

  const modeTabs = modes.map((entry) => ({
    key: `diff-${entry.key}`,
    label: <ModeLabel diff={entry.diff} label={TAB_LABELS[entry.key]} />
  }));

  const tickLabel = modeDiff.prevTick >= 0 ? `${modeDiff.prevTick} → ${modeDiff.tick}` : modeDiff.tick;

  return (
    <Box display='flex' flexDirection='column' minHeight={0}>
      <Navigation
        actions={modeDiff.tick >= 0 ? <span style={styles.tick}>{tickLabel}</span> : null}
        active={activeIndex}
        dense
        onChange={(event, value) => onModeChange(modes[value].key)}
        tabs={modeTabs}
      />

      <PanelToolbar wrap>
        <Box sx={styles.filter}>
          <FilterField onChange={setFilter} placeholder={mode.placeholder} value={filter} />
        </Box>

        {mode.operations.filter((op) => modeDiff.counts[op] > 0).map((op) => (
          <span key={op} style={styles.getOperationSummary(op)}>
            <span style={styles.summaryLabel}>{op}</span>
            <span style={styles.summaryValue}>{modeDiff.counts[op]}</span>
          </span>
        ))}

        {modeDiff.unitCount > 0 && (
          <span style={styles.summary}>
            <span style={styles.summaryLabel}>{mode.unitLabel}</span>
            <span style={styles.summaryValue}>{modeDiff.unitCount}</span>
          </span>
        )}
      </PanelToolbar>

      {key === 'entities' && <EntityDiff diff={diff.entities} filter={deferredFilter} onEntityOpen={onEntityOpen} />}
      {key === 'stringtables' && <StringTableDiff diff={diff.stringTables} filter={deferredFilter} />}
      {key === 'usercommands' && <UserCommandDiff demo={demo} diff={diff.userCommands} filter={deferredFilter} />}
    </Box>
  );
}
