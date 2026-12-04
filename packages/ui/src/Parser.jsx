import CategoryIcon from '@mui/icons-material/Category';
import CompareArrowsIcon from '@mui/icons-material/CompareArrows';
import EmailIcon from '@mui/icons-material/Email';
import GroupsIcon from '@mui/icons-material/Groups';
import InfoIcon from '@mui/icons-material/Info';
import KeyboardIcon from '@mui/icons-material/Keyboard';
import PauseCircleOutlineIcon from '@mui/icons-material/PauseCircleOutline';
import StorageIcon from '@mui/icons-material/Storage';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { Alert, Box, Chip, Paper, Snackbar, Tooltip } from '@mui/material';
import { useCallback, useMemo, useRef, useState } from 'react';

import BottomBar from './bottomBar/BottomBar';
import Cs2GameInfo from './bottomBar/Cs2GameInfo';
import Navigation from './components/Navigation';
import Blueprint from './home/Blueprint';
import DropOverlay from './home/DropOverlay';
import Home from './home/Home';
import LoadingCard from './home/LoadingCard';
import SelectGameCard from './home/SelectGameCard';
import * as styles from './Parser.styles';
import usePlayer from './player/usePlayer';
import * as shared from './shared.styles';
import DiffExplorer from './tabs/diff/DiffExplorer';
import EntityExplorer from './tabs/entities/EntityExplorer';
import FreezeToggle from './tabs/FreezeToggle';
import InfoExplorer from './tabs/info/InfoExplorer';
import PacketExplorer from './tabs/packets/PacketExplorer';
import StringTables from './tabs/stringTables/StringTables';
import MatchSummary from './tabs/summary/MatchSummary';
import TabHelp from './tabs/TabHelp';
import { TAB_LABELS } from './tabs/tabLabels';
import UserCommands from './tabs/userCommands/UserCommands';
import useWatchlist from './tabs/watchlist/useWatchlist';
import Watchlist from './tabs/watchlist/Watchlist';

const BOTTOM_BAR_HEIGHT = 64;
const CS2_GAME_INFO_HEIGHT = 32;
const SEEK_BAR_HEIGHT = 34;

const TABS = [
  { key: 'summary', icon: <GroupsIcon />, label: TAB_LABELS.summary, live: true, overflow: 'auto' },
  { key: 'packets', icon: <EmailIcon />, label: TAB_LABELS.packets, updatesWhenPaused: true },
  { key: 'entities', icon: <CategoryIcon />, label: TAB_LABELS.entities, updatesWhenPaused: true },
  { key: 'watchlist', icon: <VisibilityIcon />, label: TAB_LABELS.watchlist, live: true },
  { key: 'stringtables', icon: <StorageIcon />, label: TAB_LABELS.stringtables, updatesWhenPaused: true },
  { key: 'usercommands', icon: <KeyboardIcon />, label: TAB_LABELS.usercommands, updatesWhenPaused: true },
  { key: 'diff', icon: <CompareArrowsIcon />, label: TAB_LABELS.diff, updatesWhenPaused: true },
  { key: 'info', icon: <InfoIcon />, label: TAB_LABELS.info, overflow: 'auto' }
];

function TabPanel({ active, children }) {
  const frozen = useRef(children);

  if (active) {
    frozen.current = children;
  }

  return <Box display={active ? 'contents' : 'none'}>{frozen.current}</Box>;
}

export default function Parser() {
  const [tabIndex, setTabIndex] = useState(0);
  const [frozen, setFrozen] = useState(false);
  const [library, setLibrary] = useState(null);
  const [diffMode, setDiffMode] = useState('entities');
  const [entityOpenRequest, setEntityOpenRequest] = useState(null);
  const [packetFilterRequest, setPacketFilterRequest] = useState(null);

  const isCs2 = library?.gameCode === 'cs2';

  const tabs = useMemo(
    () => TABS.filter((tab) => tab.key !== 'usercommands' || library?.hasUserCommands),
    [library?.hasUserCommands]
  );

  const activeTab = Math.min(tabIndex, tabs.length - 1);
  const summaryActive = tabs[activeTab].key === 'summary';

  const {
    demo, fileName, fileHeader, loading, loadedBlob, undetectedBlob, playing, rate, seeking, ticks, tickStore, contentVersion, playerError,
    fileInputRef, historyRef, entityDiffRef, stringTableDiffRef, userCommandDiffRef,
    clearPlayerError, refreshContent,
    handleFileChanged, handleFileOpened, handleLibrarySelected, handleUrlOpened, handleResetClicked,
    handlePlayClicked, handlePauseClicked, handleRateChange,
    handleNextTick, handlePrevTick, handleSeek,
    handleSeekToStart, handleSeekToEnd
  } = usePlayer(library, setLibrary, !(frozen && summaryActive));

  const { handleFieldToggled, watchedFields } = useWatchlist(loadedBlob);

  const opening = loading !== null || undetectedBlob !== null;

  const bottomBarOffset = BOTTOM_BAR_HEIGHT + SEEK_BAR_HEIGHT + (isCs2 ? CS2_GAME_INFO_HEIGHT : 0);

  const openTab = useCallback((index) => {
    refreshContent();
    setTabIndex(index);
  }, [refreshContent]);

  const handleTabChanged = (event, newValue) => openTab(newValue);

  const handleFreezeToggled = () => setFrozen((value) => !value);

  const tabKeys = useMemo(() => tabs.map((tab) => tab.key), [tabs]);

  const handleTabOpened = useCallback((key) => openTab(tabKeys.indexOf(key)), [openTab, tabKeys]);

  const handleDiffOpened = useCallback((mode) => {
    setDiffMode(mode);
    handleTabOpened('diff');
  }, [handleTabOpened]);

  const handleEntityOpened = useCallback((handle) => {
    setEntityOpenRequest({ handle });
    handleTabOpened('entities');
  }, [handleTabOpened]);

  const handlePacketsFiltered = useCallback((filter) => {
    setPacketFilterRequest({ filter });
    handleTabOpened('packets');
  }, [handleTabOpened]);

  const history = useMemo(() => [...historyRef.current], [contentVersion]);

  const entityDiff = useMemo(() => ({
    ...entityDiffRef.current,
    counts: { ...entityDiffRef.current.counts },
    events: [...entityDiffRef.current.events]
  }), [contentVersion]);

  const diffTick = entityDiff.tick < 0 || entityDiff.fullSnapshot ? null : entityDiff.tick;

  const stringTableDiff = useMemo(() => ({
    ...stringTableDiffRef.current,
    counts: { ...stringTableDiffRef.current.counts },
    events: [...stringTableDiffRef.current.events]
  }), [contentVersion]);

  const userCommandDiff = useMemo(() => library?.hasUserCommands ? {
    ...userCommandDiffRef.current,
    counts: { ...userCommandDiffRef.current.counts },
    events: [...userCommandDiffRef.current.events]
  } : null, [contentVersion, library?.hasUserCommands]);

  const gameInfo = useMemo(
    () => isCs2 ? <Cs2GameInfo demo={demo} fileHeader={fileHeader} seeking={seeking} tickStore={tickStore} /> : null,
    [isCs2, demo, fileHeader, seeking, tickStore]
  );

  const handleFileDropped = (file) => {
    setTabIndex(0);
    handleFileOpened(file);
  };

  const handleReset = () => {
    handleResetClicked();
    setTabIndex(0);
  };

  return (
    <>
      <Snackbar
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        autoHideDuration={5000}
        key={playerError?.id}
        onClose={clearPlayerError}
        open={Boolean(playerError)}
      >
        <Alert onClose={clearPlayerError} severity='error' sx={styles.error} variant='filled'>{playerError?.message}</Alert>
      </Snackbar>

      {(!fileName || opening) && <Blueprint />}

      {fileName ? (
        <>
          {opening && (
            <Box sx={shared.screenCenter}>
              {loading === null
                ? <SelectGameCard name={fileName} onCancel={handleReset} onSelect={handleLibrarySelected} />
                : <LoadingCard loading={loading} name={fileName} onCancel={handleReset} />}
            </Box>
          )}

          <Box display={opening ? 'none' : 'contents'}>
            <Box component={Paper} display='flex' flexDirection='column' marginBottom={`${bottomBarOffset}px`} minHeight={0}>
              <Navigation
                actions={
                  <>
                    {summaryActive && <FreezeToggle frozen={frozen} onToggle={handleFreezeToggled} />}
                    {playing && tabs[activeTab].updatesWhenPaused && (
                      <Tooltip arrow title={`This tab refreshes on pause, step and seek. ${TAB_LABELS.summary} and ${TAB_LABELS.watchlist} update live.`}>
                        <Chip icon={<PauseCircleOutlineIcon />} label='Updates on pause' size='small' sx={styles.pausedUpdatesChip} />
                      </Tooltip>
                    )}
                    <TabHelp onPacketsFilter={handlePacketsFiltered} onTabOpen={handleTabOpened} tabKey={tabs[activeTab].key} tabKeys={tabKeys} />
                    <Chip label={fileName} onDelete={handleReset} sx={styles.fileChip} title={fileName} variant='outlined' />
                  </>
                }
                active={activeTab}
                onChange={handleTabChanged}
                tabs={tabs}
              />

              <Box display='flex' flexDirection='column' minHeight={0} overflow={tabs[activeTab].overflow}>
                {tabs.map((tab, index) => {
                  const active = activeTab === index;

                  if (tab.live) {
                    return (
                      <Box key={tab.key} display={active ? 'contents' : 'none'}>
                        {tab.key === 'summary' && <MatchSummary active={active} demo={demo} library={library} onEntityOpen={handleEntityOpened} seeking={seeking} tickStore={tickStore} contentVersion={contentVersion} />}
                        {tab.key === 'watchlist' && <Watchlist active={active} blob={loadedBlob} contentVersion={contentVersion} demo={demo} fields={watchedFields} library={library} onEntityOpen={handleEntityOpened} onFieldToggle={handleFieldToggled} onSeek={handleSeek} playing={playing} seeking={seeking} tickStore={tickStore} />}
                      </Box>
                    );
                  }

                  return (
                    <TabPanel key={tab.key} active={active}>
                      {tab.key === 'packets' && <PacketExplorer diffTick={diffTick} exampleMessageType={library?.exampleMessageType} filterRequest={packetFilterRequest} history={history} onDiffOpen={handleDiffOpened} onTabOpen={handleTabOpened} />}
                      {tab.key === 'entities' && <EntityExplorer demo={demo} contentVersion={contentVersion} entityDiff={entityDiff} onEntityOpen={handleEntityOpened} onWatchToggle={handleFieldToggled} openRequest={entityOpenRequest} watchedFields={watchedFields} />}
                      {tab.key === 'stringtables' && <StringTables contentVersion={contentVersion} demo={demo} />}
                      {tab.key === 'usercommands' && <UserCommands contentVersion={contentVersion} demo={demo} />}
                      {tab.key === 'diff' && <DiffExplorer activeMode={diffMode} demo={demo} entityDiff={entityDiff} onEntityOpen={handleEntityOpened} onModeChange={setDiffMode} stringTableDiff={stringTableDiff} userCommandDiff={userCommandDiff} />}
                      {tab.key === 'info' && <InfoExplorer demo={demo} fileHeader={fileHeader} fileName={fileName} ticks={ticks} />}
                    </TabPanel>
                  );
                })}
              </Box>
            </Box>

            <BottomBar
              key={fileName}
              blob={loadedBlob}
              demo={demo}
              fileName={fileName}
              gameInfo={gameInfo}
              height={BOTTOM_BAR_HEIGHT}
              library={library}
              onNextTick={handleNextTick}
              onPauseClick={handlePauseClicked}
              onPlayClick={handlePlayClicked}
              onPrevTick={handlePrevTick}
              onRateChange={handleRateChange}
              onSeek={handleSeek}
              onSeekToEnd={handleSeekToEnd}
              onSeekToStart={handleSeekToStart}
              playing={playing}
              rate={rate}
              seeking={seeking}
              ticks={ticks}
              tickStore={tickStore}
            />
          </Box>
        </>
      ) : (
        <Home fileInputRef={fileInputRef} onDemoOpen={handleUrlOpened} onFileChange={handleFileChanged} />
      )}

      <DropOverlay onFileDrop={handleFileDropped} />
    </>
  );
}
