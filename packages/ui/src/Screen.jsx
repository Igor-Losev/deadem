import ErrorMessage from './components/ErrorMessage';
import DemoExplorer from './DemoExplorer';
import Blueprint from './home/Blueprint';
import DropOverlay from './home/DropOverlay';
import Home from './home/Home';
import OpeningCard from './home/OpeningCard';
import useDemoFile from './player/useDemoFile';

export default function Screen() {
  const { clearError, close, demoFile, error, openFile, opening, openUrl, selectGame } = useDemoFile();

  return (
    <>
      <ErrorMessage error={error} onClose={clearError} />

      {demoFile === null && <Blueprint />}
      {demoFile === null && opening === null && <Home onDemoOpen={openUrl} onFileOpen={openFile} />}
      {opening !== null && <OpeningCard onCancel={close} onGameSelect={selectGame} opening={opening} />}
      {demoFile !== null && <DemoExplorer demoFile={demoFile} onClose={close} />}

      <DropOverlay onFileDrop={openFile} />
    </>
  );
}
