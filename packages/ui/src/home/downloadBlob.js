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

export default async function downloadBlob(url, signal, onProgress) {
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
