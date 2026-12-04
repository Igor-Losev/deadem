import { Box, LinearProgress } from '@mui/material';

import PopupCard from '../components/PopupCard';

import * as styles from './LoadingCard.styles';

const BYTES_PER_MEGABYTE = 1024 * 1024;

const STAGES = {
  download: { status: 'Starting the download', title: 'Downloading demo' },
  read: { status: 'Reading the file', title: 'Opening demo' }
};

function formatMegabytes(bytes) {
  return (bytes / BYTES_PER_MEGABYTE).toFixed(0);
}

export default function LoadingCard({ loading, name, onCancel }) {
  const { loadedBytes, stage, totalBytes } = loading;
  const { status, title } = STAGES[stage];

  const percent = totalBytes > 0 ? Math.floor(loadedBytes * 100 / totalBytes) : null;

  return (
    <PopupCard fileName={name} onCancel={onCancel} title={title}>
      <div>
        <LinearProgress color='secondary' sx={styles.bar} value={percent ?? 0} variant={percent === null ? 'indeterminate' : 'determinate'} />

        <Box sx={styles.status}>
          <span>{percent === null ? status : `${formatMegabytes(loadedBytes)} of ${formatMegabytes(totalBytes)} MB`}</span>
          {percent !== null && <span>{percent}%</span>}
        </Box>
      </div>
    </PopupCard>
  );
}
