async function countBytes(stream, onBytes) {
  const reader = stream.getReader();

  let loaded = 0;

  for (;;) {
    const { done, value } = await reader.read();

    if (done) {
      return;
    }

    loaded += value.length;

    onBytes(loaded);
  }
}

export default async function downloadBlob(url, signal, onProgress) {
  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error(`Download failed: HTTP [ ${response.status} ]`);
  }

  const total = Number(response.headers.get('content-length')) || 0;
  const [ counted, stored ] = response.body.tee();

  const [ blob ] = await Promise.all([
    new Response(stored).blob(),
    countBytes(counted, (loaded) => onProgress(loaded, total))
  ]);

  return blob;
}
