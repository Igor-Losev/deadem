const LIBRARIES = {
  cs2: () => import('@deademx/cs2'),
  deadlock: () => import('@deademx/deadlock'),
  dota2: () => import('@deademx/dota2')
};

export default function loadLibrary(gameCode) {
  return LIBRARIES[gameCode]();
}
