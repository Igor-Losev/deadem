import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';
import SearchOffIcon from '@mui/icons-material/SearchOff';
import { memo, useMemo } from 'react';

import EmptyState from '../../components/EmptyState';
import { DIFF_MAX_ROWS } from '../../player/config';
import { TAB_LABELS } from '../tabLabels';
import resolvePlayerName from '../userCommands/resolvePlayerName';
import toPlainObject from '../userCommands/toPlainObject';

import Change from './Change';
import * as styles from './diff.styles';
import formatValue from './formatValue';

function flattenChanges(value, path, fields) {
  if (value === null || typeof value !== 'object' || ArrayBuffer.isView(value)) {
    fields.push({ path, value });

    return fields;
  }

  for (const key of Object.keys(value)) {
    flattenChanges(value[key], path === '' ? key : `${path}.${key}`, fields);
  }

  return fields;
}

function buildCommands(events, demo) {
  return events.map(({ commandEvent, number }) => {
    const command = commandEvent.userCommand;
    const changes = commandEvent.getChanges();

    return {
      fields: flattenChanges(toPlainObject(changes), '', [ ]),
      gap: commandEvent.gap,
      name: demo === null ? null : resolvePlayerName(demo, command),
      number,
      operation: changes === command.state ? 'KEYFRAME' : 'DELTA',
      slot: command.slot
    };
  });
}

function filterCommands(commands, filter) {
  const trimmedFilter = filter.trim();

  if (!trimmedFilter) {
    return commands;
  }

  if (/^\d+$/.test(trimmedFilter)) {
    return commands.filter((command) => String(command.slot).startsWith(trimmedFilter));
  }

  const lowerFilter = trimmedFilter.toLowerCase();
  const filtered = [ ];

  for (const command of commands) {
    if ((command.name ?? '').toLowerCase().includes(lowerFilter)) {
      filtered.push(command);
      continue;
    }

    const fields = command.fields.filter((field) => field.path.toLowerCase().includes(lowerFilter));

    if (fields.length > 0) {
      filtered.push({ ...command, fields });
    }
  }

  return filtered;
}

function UserCommandDiff({ demo, diff, filter }) {
  const commands = useMemo(() => buildCommands(diff.events, demo), [diff, demo]);

  if (diff.fullSnapshot) {
    return <EmptyState icon={InboxOutlinedIcon} text={`Full snapshot — too big to diff. See the ${TAB_LABELS.usercommands} tab for the full state.`} />;
  }

  if (commands.length === 0) {
    return <EmptyState icon={InboxOutlinedIcon} text='No user commands at this tick' />;
  }

  const fieldCount = commands.reduce((sum, command) => sum + command.fields.length, 0);

  if (commands.length + fieldCount > DIFF_MAX_ROWS) {
    return <EmptyState icon={InboxOutlinedIcon} text={`Too many changes to diff: ${fieldCount.toLocaleString('en-US')} fields in ${commands.length.toLocaleString('en-US')} commands.`} />;
  }

  const visible = filterCommands(commands, filter);

  if (visible.length === 0) {
    return <EmptyState icon={SearchOffIcon} text='No changes match your filter' />;
  }

  return (
    <div style={styles.list}>
      {visible.map((command, position) => (
        <div key={`${command.slot}-${command.number}-${position}`} style={styles.block}>
          <div style={styles.head}>
            <span style={styles.getChip(command.operation)}>{command.operation}</span>
            <span style={styles.className}>{command.name ?? '—'}</span>
            <span style={styles.index}>
              slot={command.slot} cmd={command.number}{command.gap > 0 ? ` gap=${command.gap}` : ''}
            </span>
          </div>

          {command.fields.map((field) => (
            <div key={field.path} style={styles.field}>
              <span style={styles.name}>{field.path}:</span>
              <Change next={formatValue(field.value)} />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export default memo(UserCommandDiff);
