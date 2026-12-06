export const DIFF_MAX_ROWS = 2000;
export const PACKET_HISTORY_SIZE = 100;

/**
 * Reports the progress once per percent.
 */
async function reportProgress(stream, totalBytes, onProgress) {
  const reader = stream.getReader();

  let loadedBytes = 0;
  let percent = 0;

  for (;;) {
    const { done, value } = await reader.read();

    if (done) {
      return;
    }

    loadedBytes += value.length;

    const nextPercent = Math.floor(loadedBytes * 100 / totalBytes);

    if (nextPercent > percent) {
      percent = nextPercent;
      onProgress(loadedBytes, totalBytes);
    }
  }
}

export async function downloadBlob(url, signal, onProgress) {
  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error(`Download failed: HTTP [ ${response.status} ]`);
  }

  const totalBytes = Number(response.headers.get('content-length')) || 0;
  const [ counted, stored ] = response.body.tee();

  const [ blob ] = await Promise.all([
    new Response(stored).blob(),
    reportProgress(counted, totalBytes, onProgress)
  ]);

  return blob;
}

export function formatTime(seconds) {
  if (seconds == null || !isFinite(seconds) || seconds < 0) {
    return '—';
  }

  const minutes = Math.floor(seconds / 60);
  const remaining = Math.floor(seconds % 60);

  return `${minutes}:${remaining.toString().padStart(2, '0')}`;
}

/**
 * Resolves after the browser has shown the latest changes.
 */
export function waitForPaint() {
  return new Promise((resolve) => {
    requestAnimationFrame(() => setTimeout(resolve));
  });
}
