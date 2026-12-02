import { InboxOutlined as InboxOutlinedIcon } from '@mui/icons-material';
import { Box } from '@mui/material';
import { useDeferredValue, useState } from 'react';

import Navigation from './../../../Navigation/Navigation';
import EmptyState from './../EmptyState';
import FilterField from './../FilterField';
import PanelToolbar from './../PanelToolbar';

import { COUNT_BADGE_STYLE, FONT_SIZE } from './../../theme';

import EntityDiff from './EntityDiff';
import StringTableDiff from './StringTableDiff';

import {
  OPERATION_SUMMARY_STYLE,
  SUMMARY_ITEM_STYLE,
  SUMMARY_LABEL_STYLE,
  SUMMARY_VALUE_STYLE,
  TICK_STYLE,
  WRAPPER_STYLE
} from './diffStyles';

const ENTITIES_MODE_INDEX = 0;

const ENTITY_OPERATION_LABELS = [ 'CREATE', 'DELETE', 'LEAVE', 'UPDATE' ];
const TABLE_OPERATION_LABELS = [ 'CREATE', 'UPDATE' ];

const MODE_TAB_SX = { fontSize: FONT_SIZE.md, minHeight: 40, py: 0 };
const MODE_TABS_PROPS = { allowScrollButtonsMobile: true, scrollButtons: 'auto', sx: { minHeight: 40 }, variant: 'scrollable' };
const MODE_LABEL_SX = { alignItems: 'center', display: 'inline-flex', gap: 0.75 };
const TICK_BOX_SX = { flexShrink: 0, pr: 1.5 };
const FILTER_BOX_SX = { flex: '1 1 220px', minWidth: 0 };

function ModeLabel({ diff, label }) {
  return (
    <Box component='span' sx={MODE_LABEL_SX}>
      {label}
      <span style={COUNT_BADGE_STYLE}>{diff.fullSnapshot ? 'full' : diff.events.length}</span>
    </Box>
  );
}

export default function DiffExplorer({ entityDiff, onEntityOpen, stringTableDiff }) {
  const [modeIndex, setModeIndex] = useState(0);
  const [filter, setFilter] = useState('');

  const deferredFilter = useDeferredValue(filter);

  const isEntities = modeIndex === ENTITIES_MODE_INDEX;
  const diff = isEntities ? entityDiff : stringTableDiff;

  if (entityDiff.tick < 0 && stringTableDiff.tick < 0) {
    return <EmptyState icon={InboxOutlinedIcon} text='Step or seek to capture changes for the current tick' />;
  }

  const modeTabs = [
    { key: 'diff-entities', props: { label: <ModeLabel diff={entityDiff} label='Entities' />, sx: MODE_TAB_SX } },
    { key: 'diff-tables', props: { label: <ModeLabel diff={stringTableDiff} label='String Tables' />, sx: MODE_TAB_SX } }
  ];

  const operationLabels = isEntities ? ENTITY_OPERATION_LABELS : TABLE_OPERATION_LABELS;
  const opCounts = { CREATE: 0, DELETE: 0, LEAVE: 0, UPDATE: 0 };
  let unitCount = 0;

  for (const event of diff.events) {
    opCounts[event.operation] = (opCounts[event.operation] || 0) + 1;
    unitCount += isEntities ? event.fields.length : event.entryCount;
  }

  const tickLabel = diff.prevTick >= 0 ? `${diff.prevTick} → ${diff.tick}` : diff.tick;

  return (
    <div style={WRAPPER_STYLE}>
      <Navigation
        actions={diff.tick >= 0 ? <Box sx={TICK_BOX_SX}><span style={TICK_STYLE}>{tickLabel}</span></Box> : null}
        active={modeIndex}
        onChange={(event, value) => setModeIndex(value)}
        tabs={modeTabs}
        tabsProps={MODE_TABS_PROPS}
      />

      <PanelToolbar wrap>
        <Box sx={FILTER_BOX_SX}>
          <FilterField
            onChange={setFilter}
            placeholder={isEntities ? 'Filter by class, index or field...' : 'Filter by table or key...'}
            value={filter}
          />
        </Box>

        {operationLabels.filter((op) => opCounts[op] > 0).map((op) => (
          <span key={op} style={OPERATION_SUMMARY_STYLE[op]}>
            <span style={SUMMARY_LABEL_STYLE}>{op}</span>
            <span style={SUMMARY_VALUE_STYLE}>{opCounts[op]}</span>
          </span>
        ))}

        {diff.events.length > 0 && (
          <span style={SUMMARY_ITEM_STYLE}>
            <span style={SUMMARY_LABEL_STYLE}>{isEntities ? 'FIELDS' : 'ENTRIES'}</span>
            <span style={SUMMARY_VALUE_STYLE}>{unitCount}</span>
          </span>
        )}
      </PanelToolbar>

      {isEntities
        ? <EntityDiff diff={entityDiff} filter={deferredFilter} onEntityOpen={onEntityOpen} />
        : <StringTableDiff diff={stringTableDiff} filter={deferredFilter} />}
    </div>
  );
}
