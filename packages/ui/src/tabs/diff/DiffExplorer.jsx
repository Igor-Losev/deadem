import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';
import { Box } from '@mui/material';
import { useDeferredValue, useMemo, useState } from 'react';

import EmptyState from '../../components/EmptyState';
import FilterField from '../../components/FilterField';
import Navigation from '../../components/Navigation';
import PanelToolbar from '../../components/PanelToolbar';
import * as shared from '../../shared.styles';
import { TAB_LABELS } from '../tabLabels';

import decodeCommands from './decodeCommands';
import * as styles from './DiffExplorer.styles';
import EntityDiff from './EntityDiff';
import StringTableDiff from './StringTableDiff';
import UserCommandDiff from './UserCommandDiff';

const MODES = [
  {
    Events: EntityDiff,
    emptyText: 'No entity changes at this tick',
    eventLabel: 'entities',
    key: 'entities',
    placeholder: 'Filter by class, index or field...',
    unitLabel: 'fields'
  },
  {
    Events: StringTableDiff,
    emptyText: 'No string table changes at this tick',
    eventLabel: 'tables',
    key: 'stringTables',
    placeholder: 'Filter by table or key...',
    unitLabel: 'entries'
  },
  {
    Events: UserCommandDiff,
    emptyText: 'No user commands at this tick',
    eventLabel: 'commands',
    key: 'userCommands',
    placeholder: 'Filter by player, slot or field...',
    unitLabel: 'fields'
  }
];

const OPERATIONS = [ 'CREATE', 'DELETE', 'LEAVE', 'UPDATE' ];

function getEmptyText({ eventCount, events, fullSnapshot, overflow, unitCount }, { emptyText, eventLabel, key, unitLabel }) {
  if (fullSnapshot) {
    return `Full snapshot — too big to diff. See the ${TAB_LABELS[key]} tab for the full state.`;
  }

  if (overflow) {
    return `Too many changes to diff: ${unitCount.toLocaleString('en-US')} ${unitLabel} in ${eventCount.toLocaleString('en-US')} ${eventLabel}.`;
  }

  return events.length === 0 ? emptyText : null;
}

function ModeLabel({ changes, label }) {
  return (
    <span style={styles.modeLabel}>
      {label}
      <span style={shared.badge}>{changes.fullSnapshot ? 'full' : changes.eventCount}</span>
    </span>
  );
}

function Summary({ count, label, style = styles.summary }) {
  return (
    <span style={style}>
      <span style={styles.summaryLabel}>{label}</span>
      <span style={styles.summaryValue}>{count}</span>
    </span>
  );
}

export default function DiffExplorer({ activeMode, demo, diff, onEntityOpen, onModeChange }) {
  const [ filter, setFilter ] = useState('');

  const deferredFilter = useDeferredValue(filter);

  const changes = useMemo(
    () => activeMode === 'userCommands' ? decodeCommands(diff.userCommands, demo) : diff[activeMode],
    [ activeMode, demo, diff ]
  );

  const { counts, prevTick, tick, unitCount } = diff[activeMode];

  if (tick < 0) {
    return <EmptyState icon={InboxOutlinedIcon} text='No changes at this tick. Press Play or move the timeline forward.' />;
  }

  const modes = MODES.filter(({ key }) => diff[key] !== null);
  const mode = modes.find(({ key }) => key === activeMode);
  const emptyText = getEmptyText(changes, mode);

  return (
    <Box display='flex' flexDirection='column' minHeight={0}>
      <Navigation
        actions={<span style={styles.tick}>{prevTick >= 0 ? `${prevTick} → ${tick}` : tick}</span>}
        active={modes.indexOf(mode)}
        dense
        onChange={(event, index) => onModeChange(modes[index].key)}
        tabs={modes.map(({ key }) => ({ key: `diff-${key}`, label: <ModeLabel changes={diff[key]} label={TAB_LABELS[key]} /> }))}
      />

      <PanelToolbar wrap>
        <Box sx={styles.filter}>
          <FilterField onChange={setFilter} placeholder={mode.placeholder} value={filter} />
        </Box>

        {OPERATIONS.filter((operation) => counts[operation] > 0).map((operation) => (
          <Summary count={counts[operation]} key={operation} label={operation} style={styles.getOperationSummary(operation)} />
        ))}

        {unitCount > 0 && <Summary count={unitCount} label={mode.unitLabel.toUpperCase()} />}
      </PanelToolbar>

      {emptyText === null
        ? <mode.Events events={changes.events} filter={deferredFilter} onEntityOpen={onEntityOpen} />
        : <EmptyState icon={InboxOutlinedIcon} text={emptyText} />}
    </Box>
  );
}
