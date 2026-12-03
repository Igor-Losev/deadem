import { Box, LinearProgress } from '@mui/material';

import PopupCard from './../PopupCard';

const BYTES_PER_MEGABYTE = 1024 * 1024;

const NAME_SX = { color: 'text.primary', overflowWrap: 'anywhere' };
const BAR_SX = { borderRadius: '3px', height: 6 };
const DETAIL_SX = { display: 'flex', fontVariantNumeric: 'tabular-nums', justifyContent: 'space-between' };

function formatMegabytes(bytes) {
  return (bytes / BYTES_PER_MEGABYTE).toFixed(0);
}

export default function LoadingCard({ loading, name, onCancel }) {
  const { loadedBytes, stage, totalBytes } = loading;

  const isDownload = stage === 'download';
  const percent = totalBytes > 0 ? Math.floor(loadedBytes * 100 / totalBytes) : null;

  return (
    <PopupCard closeTitle='Cancel' onClose={onCancel} title={isDownload ? 'Downloading demo' : 'Opening demo'}>
      <Box sx={NAME_SX}>{name}</Box>

      <LinearProgress color='secondary' sx={BAR_SX} value={percent ?? 0} variant={percent === null ? 'indeterminate' : 'determinate'} />

      {percent !== null && (
        <Box sx={DETAIL_SX}>
          <span>{formatMegabytes(loadedBytes)} of {formatMegabytes(totalBytes)} MB</span>
          <span>{percent}%</span>
        </Box>
      )}
    </PopupCard>
  );
}
