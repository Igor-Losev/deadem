import { Box, Button, LinearProgress } from '@mui/material';

import PopupCard from './../PopupCard';

const BYTES_PER_MEGABYTE = 1024 * 1024;

const STAGES = {
  download: { status: 'Starting the download', title: 'Downloading demo' },
  read: { status: 'Reading the file', title: 'Opening demo' }
};

const BAR_SX = { borderRadius: '2px', height: 4, mb: 1 };
const STATUS_SX = { display: 'flex', fontVariantNumeric: 'tabular-nums', justifyContent: 'space-between' };

function formatMegabytes(bytes) {
  return (bytes / BYTES_PER_MEGABYTE).toFixed(0);
}

export default function LoadingCard({ loading, name, onCancel }) {
  const { loadedBytes, stage, totalBytes } = loading;
  const { status, title } = STAGES[stage];

  const percent = totalBytes > 0 ? Math.floor(loadedBytes * 100 / totalBytes) : null;

  return (
    <PopupCard actions={<Button color='inherit' onClick={onCancel}>Cancel</Button>} fileName={name} title={title}>
      <div>
        <LinearProgress color='secondary' sx={BAR_SX} value={percent ?? 0} variant={percent === null ? 'indeterminate' : 'determinate'} />

        <Box sx={STATUS_SX}>
          <span>{percent === null ? status : `${formatMegabytes(loadedBytes)} of ${formatMegabytes(totalBytes)} MB`}</span>
          {percent !== null && <span>{percent}%</span>}
        </Box>
      </div>
    </PopupCard>
  );
}
