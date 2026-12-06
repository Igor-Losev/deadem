const BYTES_PER_MEGABYTE = 1024 * 1024;

export default function formatMegabytes(bytes) {
  return (bytes / BYTES_PER_MEGABYTE).toFixed(0);
}
