import packageJson from '../../package.json';

const libraries = new Map();

function loadScript(url) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');

    script.onerror = () => reject(new Error(`Unable to load ${url}`));
    script.onload = resolve;
    script.src = url;

    document.head.append(script);
  });
}

/**
 * The script of a library puts it into the global `deadem` object.
 */
async function loadGlobalLibrary(gameCode) {
  const url = `https://cdn.jsdelivr.net/npm/@deademx/${gameCode}@${packageJson.version}/dist/deadem-${gameCode}.min.js`;

  await (typeof document === 'undefined' ? import(/* @vite-ignore */ url) : loadScript(url));

  return globalThis.deadem[gameCode];
}

/**
 * Loads every library once. A failed library is loaded again by the next call.
 */
export default function loadLibrary(gameCode) {
  if (!libraries.has(gameCode)) {
    libraries.set(gameCode, loadGlobalLibrary(gameCode).catch((error) => {
      libraries.delete(gameCode);
      throw error;
    }));
  }

  return libraries.get(gameCode);
}
