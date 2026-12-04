import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';
import { Box } from '@mui/material';
import { useDeferredValue, useState } from 'react';

import EmptyState from '../../components/EmptyState';
import FilterField from '../../components/FilterField';
import Navigation from '../../components/Navigation';
import PanelToolbar from '../../components/PanelToolbar';
import { COUNT_BADGE_STYLE, FONT_SIZE } from '../../theme';
import { TAB_LABELS } from '../tabLabels';

import {
  OPERATION_SUMMARY_STYLE,
  SUMMARY_ITEM_STYLE,
  SUMMARY_LABEL_STYLE,
  SUMMARY_VALUE_STYLE,
  TICK_STYLE,
  WRAPPER_STYLE
} from './diffStyles';
import EntityDiff from './EntityDiff';
import StringTableDiff from './StringTableDiff';
import UserCommandDiff from './UserCommandDiff';

const MODES = {
  entities: { operations: [ 'CREATE', 'DELETE', 'LEAVE', 'UPDATE' ], placeholder: 'Filter by class, index or field...', unitLabel: 'FIELDS' },
  stringtables: { operations: [ 'CREATE', 'UPDATE' ], placeholder: 'Filter by table or key...', unitLabel: 'ENTRIES' },
  usercommands: { operations: [ ], placeholder: 'Filter by player, slot or field...' }
};

const MODE_TAB_SX = { fontSize: FONT_SIZE.md, minHeight: 40, py: 0 };
const MODE_TABS_PROPS = { allowScrollButtonsMobile: true, scrollButtons: 'auto', sx: { minHeight: 40 }, variant: 'scrollable' };
const MODE_LABEL_SX = { alignItems: 'center', display: 'inline-flex', gap: 0.75 };
const TICK_BOX_SX = { flexShrink: 0, pr: 1.5 };
const FILTER_BOX_SX = { flex: '1 1 220px', minWidth: 0 };

function ModeLabel({ diff, label }) {
  return (
    <Box component='span' sx={MODE_LABEL_SX}>
      {label}
      <span style={COUNT_BADGE_STYLE}>{diff.fullSnapshot ? 'full' : diff.eventCount}</span>
    </Box>
  );
}

export default function DiffExplorer({ activeMode, demo, entityDiff, onEntityOpen, onModeChange, stringTableDiff, userCommandDiff }) {
  const [filter, setFilter] = useState('');

  const deferredFilter = useDeferredValue(filter);

  if (entityDiff.tick < 0) {
    return <EmptyState icon={InboxOutlinedIcon} text='No changes at this tick. Press Play or move the timeline forward.' />;
  }

  const modes = [
    { diff: entityDiff, key: 'entities' },
    { diff: stringTableDiff, key: 'stringtables' }
  ];

  if (userCommandDiff !== null) {
    modes.push({ diff: userCommandDiff, key: 'usercommands' });
  }

  const activeIndex = Math.max(0, modes.findIndex((entry) => entry.key === activeMode));
  const { diff, key } = modes[activeIndex];
  const mode = MODES[key];

  const modeTabs = modes.map((entry) => ({
    key: `diff-${entry.key}`,
    props: { label: <ModeLabel diff={entry.diff} label={TAB_LABELS[entry.key]} />, sx: MODE_TAB_SX }
  }));

  const tickLabel = diff.prevTick >= 0 ? `${diff.prevTick} → ${diff.tick}` : diff.tick;

  return (
    <div style={WRAPPER_STYLE}>
      <Navigation
        actions={diff.tick >= 0 ? <Box sx={TICK_BOX_SX}><span style={TICK_STYLE}>{tickLabel}</span></Box> : null}
        active={activeIndex}
        onChange={(event, value) => onModeChange(modes[value].key)}
        tabs={modeTabs}
        tabsProps={MODE_TABS_PROPS}
      />

      <PanelToolbar wrap>
        <Box sx={FILTER_BOX_SX}>
          <FilterField
            onChange={setFilter}
            placeholder={mode.placeholder}
            value={filter}
          />
        </Box>

        {mode.operations.filter((op) => diff.counts[op] > 0).map((op) => (
          <span key={op} style={OPERATION_SUMMARY_STYLE[op]}>
            <span style={SUMMARY_LABEL_STYLE}>{op}</span>
            <span style={SUMMARY_VALUE_STYLE}>{diff.counts[op]}</span>
          </span>
        ))}

        {diff.unitCount > 0 && (
          <span style={SUMMARY_ITEM_STYLE}>
            <span style={SUMMARY_LABEL_STYLE}>{mode.unitLabel}</span>
            <span style={SUMMARY_VALUE_STYLE}>{diff.unitCount}</span>
          </span>
        )}
      </PanelToolbar>

      {key === 'entities' && <EntityDiff diff={entityDiff} filter={deferredFilter} onEntityOpen={onEntityOpen} />}
      {key === 'stringtables' && <StringTableDiff diff={stringTableDiff} filter={deferredFilter} />}
      {key === 'usercommands' && <UserCommandDiff demo={demo} diff={userCommandDiff} filter={deferredFilter} />}
    </div>
  );
}
