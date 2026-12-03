import packageJson from './../../package.json';

const loadedLibraryPromises = new Map();

/**
 * @param {object} library
 * @returns {Promise<object>}
 */
export default function loadLibraryModule(library) {
  if (typeof window === 'undefined') {
    return importInWorker(library);
  }

  const existingLibrary = window.deadem?.[library.key];

  if (existingLibrary) {
    return Promise.resolve(existingLibrary);
  }

  const existingPromise = loadedLibraryPromises.get(library.key);

  if (existingPromise) {
    return existingPromise;
  }

  const promise = injectScript(library);

  loadedLibraryPromises.set(library.key, promise);

  return promise;
}

/**
 * @param {object} library
 * @returns {Promise<object>}
 */
async function importInWorker(library) {
  await import(/* @vite-ignore */ getLibraryScriptUrl(library));

  return globalThis.deadem[library.key];
}

/**
 * @param {object} library
 * @returns {Promise<object>}
 */
function injectScript(library) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');

    script.async = true;
    script.src = getLibraryScriptUrl(library);

    script.onload = () => {
      const runtimeLibrary = window.deadem?.[library.key];

      if (runtimeLibrary) {
        resolve(runtimeLibrary);
        return;
      }

      loadedLibraryPromises.delete(library.key);
      reject(new Error(`Global deadem.${library.key} is unavailable after script load`));
    };

    script.onerror = () => {
      loadedLibraryPromises.delete(library.key);
      reject(new Error(`Failed to load ${library.npmPackageName} from CDN`));
    };

    document.head.appendChild(script);
  });
}

/**
 * @param {object} library
 * @returns {string}
 */
function getLibraryScriptUrl(library) {
  return `//cdn.jsdelivr.net/npm/${library.npmPackageName}@${packageJson.version}/dist/${library.scriptFileName}`;
}
