import CategoryIcon from '@mui/icons-material/Category';
import CompareArrowsIcon from '@mui/icons-material/CompareArrows';
import EmailIcon from '@mui/icons-material/Email';
import GroupsIcon from '@mui/icons-material/Groups';
import InfoIcon from '@mui/icons-material/Info';
import KeyboardIcon from '@mui/icons-material/Keyboard';
import PauseCircleOutlineIcon from '@mui/icons-material/PauseCircleOutline';
import StorageIcon from '@mui/icons-material/Storage';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { Alert, Box, Chip, Paper, Snackbar, Tooltip, Typography } from '@mui/material';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import Navigation from './../Navigation/Navigation';

import BottomBar from './components/BottomBar/BottomBar';
import Cs2GameInfo from './components/BottomBar/Cs2GameInfo';
import DiffExplorer from './components/EntityDiff/DiffExplorer';
import EntityExplorer from './components/EntityExplorer/EntityExplorer';
import FreezeToggle from './components/FreezeToggle/FreezeToggle';
import InfoExplorer from './components/InfoExplorer/InfoExplorer';
import LoadingCard from './components/LoadingCard/LoadingCard';
import MatchSummary from './components/MatchSummary/MatchSummary';
import PacketExplorer from './components/PacketExplorer/PacketExplorer';
import ParserLanding from './components/ParserLanding/ParserLanding';
import SelectGameCard from './components/SelectGameCard/SelectGameCard';
import StringTables from './components/StringTables/StringTables';
import TabHelp from './components/TabHelp/TabHelp';
import UploadForm from './components/UploadForm/UploadForm';
import UserCommands from './components/UserCommands/UserCommands';
import Watchlist from './components/Watchlist/Watchlist';

import usePlayer from './hooks/usePlayer';
import useWatchlist from './hooks/useWatchlist';

import { TAB_LABELS } from './tabLabels';
import { COLORS, FONT_SIZE, ICON_SIZE } from './theme';

const BOTTOM_BAR_HEIGHT = 64;
const CS2_GAME_INFO_HEIGHT = 32;
const SEEK_BAR_HEIGHT = 34;

const FILE_CHIP_SX = { fontSize: FONT_SIZE.md, maxWidth: 320 };
const PAUSED_UPDATES_CHIP_SX = {
  backgroundColor: COLORS.accentBackground,
  color: COLORS.accent,
  fontSize: FONT_SIZE.sm,
  fontWeight: 600,
  height: 28,
  '& .MuiChip-icon': { color: COLORS.accent, fontSize: ICON_SIZE.sm, marginLeft: '10px', marginRight: '-4px' },
  '& .MuiChip-label': { paddingLeft: '12px', paddingRight: '12px' }
};
const TAB_STYLE = { fontSize: FONT_SIZE.md, minHeight: '50px', '& .MuiTab-iconWrapper': { fontSize: ICON_SIZE.md } };

const TABS = [
  {
    key: 'summary',
    live: true,
    overflow: 'auto',
    props: { icon: <GroupsIcon />, label: TAB_LABELS.summary, sx: TAB_STYLE }
  },
  {
    key: 'packets',
    overflow: null,
    updatesWhenPaused: true,
    props: { icon: <EmailIcon />, label: TAB_LABELS.packets, sx: TAB_STYLE }
  },
  {
    key: 'entities',
    overflow: null,
    updatesWhenPaused: true,
    props: { icon: <CategoryIcon />, label: TAB_LABELS.entities, sx: TAB_STYLE }
  },
  {
    key: 'watchlist',
    live: true,
    overflow: null,
    props: { icon: <VisibilityIcon />, label: TAB_LABELS.watchlist, sx: TAB_STYLE }
  },
  {
    key: 'stringtables',
    overflow: null,
    updatesWhenPaused: true,
    props: { icon: <StorageIcon />, label: TAB_LABELS.stringtables, sx: TAB_STYLE }
  },
  {
    key: 'usercommands',
    overflow: null,
    updatesWhenPaused: true,
    props: { icon: <KeyboardIcon />, label: TAB_LABELS.usercommands, sx: TAB_STYLE }
  },
  {
    key: 'diff',
    overflow: null,
    updatesWhenPaused: true,
    props: { icon: <CompareArrowsIcon />, label: TAB_LABELS.diff, sx: TAB_STYLE }
  },
  {
    key: 'info',
    overflow: 'auto',
    props: { icon: <InfoIcon />, label: TAB_LABELS.info, sx: TAB_STYLE }
  }
];

function TabPanel({ active, children }) {
  const frozen = useRef(children);

  if (active) {
    frozen.current = children;
  }

  return <Box display={active ? 'contents' : 'none'}>{frozen.current}</Box>;
}

export default function Parser({ isVisible = true, openRequest = null }) {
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
  } = usePlayer(library, setLibrary, isVisible && !(frozen && summaryActive));

  const { handleFieldToggled, watchedFields } = useWatchlist(loadedBlob);

  const opening = loading !== null || undetectedBlob !== null;

  const handledOpenRequestRef = useRef(null);

  useEffect(() => {
    if (openRequest === null || openRequest === handledOpenRequestRef.current) {
      return;
    }

    handledOpenRequestRef.current = openRequest;
    setTabIndex(0);

    if (openRequest.file) {
      handleFileOpened(openRequest.file);
    } else {
      handleUrlOpened(openRequest.url, openRequest.name);
    }
  }, [ openRequest, handleFileOpened, handleUrlOpened ]);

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
        <Alert
          onClose={clearPlayerError}
          severity='error'
          sx={{ alignItems: 'center', width: '100%' }}
          variant='filled'
        >
          {playerError?.message}
        </Alert>
      </Snackbar>

      {fileName ? (
        <>
          {opening && (
            <Box alignItems='center' display='flex' flex={1} justifyContent='center'>
              {loading === null
                ? <SelectGameCard name={fileName} onCancel={handleReset} onSelect={handleLibrarySelected} />
                : <LoadingCard loading={loading} name={fileName} onCancel={handleReset} />}
            </Box>
          )}

          <Box display={opening ? 'none' : 'contents'}>
            <Box component={Paper} display='flex' flexDirection='column' marginBottom={`${bottomBarOffset}px`} minHeight={0}>
              <Navigation
                actions={
                  <Box alignItems='center' display='flex' gap={1} pr={1}>
                    {summaryActive && <FreezeToggle frozen={frozen} onToggle={handleFreezeToggled} />}
                    {playing && tabs[activeTab].updatesWhenPaused && (
                      <Tooltip arrow title={`This tab refreshes on pause, step and seek. ${TAB_LABELS.summary} and ${TAB_LABELS.watchlist} update live.`}>
                        <Chip icon={<PauseCircleOutlineIcon />} label='Updates on pause' size='small' sx={PAUSED_UPDATES_CHIP_SX} />
                      </Tooltip>
                    )}
                    <TabHelp onPacketsFilter={handlePacketsFiltered} onTabOpen={handleTabOpened} tabKey={tabs[activeTab].key} tabKeys={tabKeys} />
                    <Chip label={fileName} onDelete={handleReset} sx={FILE_CHIP_SX} variant='outlined' />
                  </Box>
                }
                active={activeTab}
                onChange={handleTabChanged}
                tabs={tabs}
                tabsProps={{ allowScrollButtonsMobile: true, scrollButtons: 'auto', sx: { minHeight: '50px' }, variant: 'scrollable' }}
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
        <>
          <Box alignItems='center' display='flex' flexDirection='column' gap={1} mb={2}>
            <UploadForm onFileChange={handleFileChanged} ref={fileInputRef} />
            <Typography color='text.secondary' variant='body2'>or drop a .dem file anywhere on the page</Typography>
          </Box>

          <ParserLanding />
        </>
      )}
    </>
  );
}
