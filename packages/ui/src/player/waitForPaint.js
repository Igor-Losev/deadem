/**
 * Resolves after the browser has shown the latest changes.
 */
export default function waitForPaint() {
  return new Promise((resolve) => {
    requestAnimationFrame(() => setTimeout(resolve));
  });
}
