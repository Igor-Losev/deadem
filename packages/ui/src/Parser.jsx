import ErrorMessage from './components/ErrorMessage';
import DemoExplorer from './DemoExplorer';
import Blueprint from './home/Blueprint';
import DropOverlay from './home/DropOverlay';
import Home from './home/Home';
import OpeningCard from './home/OpeningCard';
import useDemoFile from './home/useDemoFile';

export default function Parser() {
  const { clearError, close, demoFile, error, openFile, opening, openUrl, selectLibrary } = useDemoFile();

  return (
    <>
      <ErrorMessage error={error} onClose={clearError} />

      {demoFile === null && <Blueprint />}
      {demoFile === null && opening === null && <Home onDemoOpen={openUrl} onFileOpen={openFile} />}
      {opening !== null && <OpeningCard onCancel={close} onLibrarySelect={selectLibrary} opening={opening} />}
      {demoFile !== null && <DemoExplorer demoFile={demoFile} onClose={close} />}

      <DropOverlay onFileDrop={openFile} />
    </>
  );
}
