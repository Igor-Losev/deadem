import loadLibraryModule from '#libraryLoader';

export const LIBRARIES = [
  {
    key: 'deadlock',
    gameCode: 'deadlock',
    hasUserCommands: true,
    gameLabel: 'Deadlock',
    exampleMessageType: 'k_EUserMsg_Damage',
    gameDirectory: 'citadel',
    npmPackageName: '@deademx/deadlock',
    scriptFileName: 'deadem-deadlock.min.js'
  },
  {
    key: 'dota2',
    gameCode: 'dota2',
    hasUserCommands: false,
    gameLabel: 'Dota 2',
    exampleMessageType: 'DOTA_UM_ChatEvent',
    gameDirectory: 'dota',
    npmPackageName: '@deademx/dota2',
    scriptFileName: 'deadem-dota2.min.js'
  },
  {
    key: 'cs2',
    gameCode: 'cs2',
    hasUserCommands: true,
    gameLabel: 'Counter-Strike 2',
    exampleMessageType: 'CS_UM_Damage',
    gameDirectory: 'csgo',
    npmPackageName: '@deademx/cs2',
    scriptFileName: 'deadem-cs2.min.js'
  }
];

export { loadLibraryModule };
