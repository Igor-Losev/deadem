import CategoryIcon from '@mui/icons-material/Category';
import CompareArrowsIcon from '@mui/icons-material/CompareArrows';
import EmailIcon from '@mui/icons-material/Email';
import GroupsIcon from '@mui/icons-material/Groups';
import InfoIcon from '@mui/icons-material/Info';
import KeyboardIcon from '@mui/icons-material/Keyboard';
import PauseCircleOutlineIcon from '@mui/icons-material/PauseCircleOutline';
import StorageIcon from '@mui/icons-material/Storage';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { Box, Chip, Paper, Tooltip } from '@mui/material';
import { useState } from 'react';

import Navigation from './components/Navigation';
import TabPanel from './components/TabPanel';
import { getBarHeight } from './playback/playback';
import PlaybackBar from './playback/PlaybackBar';
import usePlayer from './player/usePlayer';
import DiffExplorer from './tabs/diff/DiffExplorer';
import EntityExplorer from './tabs/entities/EntityExplorer';
import FreezeToggle from './tabs/FreezeToggle';
import InfoExplorer from './tabs/info/InfoExplorer';
import PacketExplorer from './tabs/packets/PacketExplorer';
import StringTables from './tabs/stringTables/StringTables';
import MatchSummary from './tabs/summary/MatchSummary';
import TabHelp from './tabs/TabHelp';
import { TAB_LABELS } from './tabs/tabs';
import UserCommands from './tabs/userCommands/UserCommands';
import useTabs from './tabs/useTabs';
import useWatchlist from './tabs/watchlist/useWatchlist';
import Watchlist from './tabs/watchlist/Watchlist';
import { COLORS, FONT_SIZE, ICON_SIZE } from './theme/tokens';

const TABS = [
  { key: 'summary', icon: <GroupsIcon />, label: TAB_LABELS.summary, live: true, overflow: 'auto' },
  { key: 'packets', icon: <EmailIcon />, label: TAB_LABELS.packets, updatesWhenPaused: true },
  { key: 'entities', icon: <CategoryIcon />, label: TAB_LABELS.entities, updatesWhenPaused: true },
  { key: 'watchlist', icon: <VisibilityIcon />, label: TAB_LABELS.watchlist, live: true },
  { key: 'stringTables', icon: <StorageIcon />, label: TAB_LABELS.stringTables, updatesWhenPaused: true },
  { key: 'userCommands', icon: <KeyboardIcon />, label: TAB_LABELS.userCommands, updatesWhenPaused: true },
  { key: 'diff', icon: <CompareArrowsIcon />, label: TAB_LABELS.diff, updatesWhenPaused: true },
  { key: 'info', icon: <InfoIcon />, label: TAB_LABELS.info, overflow: 'auto' }
];

export default function DemoExplorer({ demoFile, onClose }) {
  const { game, name, player } = demoFile;

  const [ frozen, setFrozen ] = useState(false);

  const { activeKey, diffMode, entityRequest, openDiff, openEntity, openPackets, openTab, packetRequest, setDiffMode } = useTabs(player);
  const { toggleField, watchedFields } = useWatchlist();
  const { contentVersion, diff, history, playing, rate, seeking } = usePlayer(player, !frozen || activeKey !== 'summary');

  const demo = player.getDemo();
  const diffTick = diff.entities.tick < 0 || diff.entities.fullSnapshot ? null : diff.entities.tick;
  const tabs = TABS.filter(({ key }) => key !== 'userCommands' || game.hasUserCommands);
  const activeTab = tabs.find(({ key }) => key === activeKey);

  const handleFreezeToggled = () => {
    player.refresh();
    setFrozen(!frozen);
  };

  const panels = {
    diff: <DiffExplorer activeMode={diffMode} demo={demo} diff={diff} onEntityOpen={openEntity} onModeChange={setDiffMode} />,
    entities: <EntityExplorer contentVersion={contentVersion} demo={demo} entityDiff={diff.entities} onEntityOpen={openEntity} onWatchToggle={toggleField} openRequest={entityRequest} watchedFields={watchedFields} />,
    info: <InfoExplorer demoFile={demoFile} />,
    packets: <PacketExplorer diffTick={diffTick} exampleMessageType={game.exampleMessageType} filterRequest={packetRequest} history={history} onDiffOpen={openDiff} onTabOpen={openTab} />,
    stringTables: <StringTables contentVersion={contentVersion} demo={demo} />,
    summary: <MatchSummary active={activeKey === 'summary'} contentVersion={contentVersion} demoFile={demoFile} onEntityOpen={openEntity} seeking={seeking} />,
    userCommands: <UserCommands contentVersion={contentVersion} demo={demo} />,
    watchlist: <Watchlist active={activeKey === 'watchlist'} contentVersion={contentVersion} demoFile={demoFile} fields={watchedFields} onEntityOpen={openEntity} onFieldToggle={toggleField} playing={playing} seeking={seeking} />
  };

  return (
    <>
      <Paper sx={styles.getContent(game.getScore !== undefined)}>
        <Navigation
          actions={
            <>
              {activeKey === 'summary' && <FreezeToggle frozen={frozen} onToggle={handleFreezeToggled} />}
              {playing && activeTab.updatesWhenPaused && (
                <Tooltip arrow title={`This tab refreshes on pause, step and seek. ${TAB_LABELS.summary} and ${TAB_LABELS.watchlist} update live.`}>
                  <Chip icon={<PauseCircleOutlineIcon />} label='Updates on pause' size='small' sx={styles.pausedUpdatesChip} />
                </Tooltip>
              )}
              <TabHelp hasUserCommands={game.hasUserCommands} onPacketsFilter={openPackets} onTabOpen={openTab} tabKey={activeKey} />
              <Chip label={name} onDelete={onClose} sx={styles.fileChip} title={name} variant='outlined' />
            </>
          }
          active={tabs.indexOf(activeTab)}
          onChange={(event, index) => openTab(tabs[index].key)}
          tabs={tabs}
        />

        <Box sx={styles.getTab(activeTab.overflow)}>
          {tabs.map(({ key, live }) => <TabPanel active={key === activeKey} key={key} live={live}>{panels[key]}</TabPanel>)}
        </Box>
      </Paper>

      <PlaybackBar demoFile={demoFile} playing={playing} rate={rate} seeking={seeking} />
    </>
  );
}

const styles = {
  fileChip: { flexShrink: 1000, fontSize: FONT_SIZE.md, maxWidth: 200, minWidth: 72, mr: 1 },

  pausedUpdatesChip: {
    backgroundColor: COLORS.accentBackground,
    color: COLORS.accent,
    fontSize: FONT_SIZE.sm,
    fontWeight: 600,
    height: 28,
    '& .MuiChip-icon': { color: COLORS.accent, fontSize: ICON_SIZE.sm, marginLeft: '10px', marginRight: '-4px' },
    '& .MuiChip-label': { paddingLeft: '12px', paddingRight: '12px' }
  },

  getContent: (hasScore) => ({ display: 'flex', flexDirection: 'column', marginBottom: `${getBarHeight(hasScore)}px`, minHeight: 0 }),
  getTab: (overflow) => ({ display: 'flex', flexDirection: 'column', minHeight: 0, overflow })
};
