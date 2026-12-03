import getPlayerCounters from './getPlayerCounters';

const PLAYER_CLASS = 'CDOTA_PlayerResource';

const RADIANT_TEAM = 2;
const DIRE_TEAM = 3;
const TEAM_SIZE = 5;
const NULL_HANDLE = 0xFFFFFF;
const PLAYER_PERSPECTIVE = 3;

const COUNTER_FIELDS = Array.from({ length: TEAM_SIZE * 2 }, (_, key) => ({
  deaths: getArrayFieldName('m_vecPlayerTeamData', key, 'm_iDeaths'),
  key,
  kills: getArrayFieldName('m_vecPlayerTeamData', key, 'm_iKills'),
  team: getTeam(key)
}));

function getArrayFieldName(field, index, key) {
  return `${field}.${index.toString().padStart(4, '0')}.${key}`;
}

function getTeam(key) {
  return key < TEAM_SIZE ? RADIANT_TEAM : DIRE_TEAM;
}

function findScoreboardEntity(demo) {
  if (!demo) {
    return null;
  }

  const [ entity = null ] = demo.getEntitiesByClassNameIterator(PLAYER_CLASS);

  return entity;
}

function readArrayField(entity, field, index) {
  return (key, fallback) => entity.getField(getArrayFieldName(field, index, key)) ?? fallback;
}

/**
 * Reading the array field itself is slow, because it builds every element.
 */
function getArrayLength(entity, field, key) {
  let length = 0;

  while (readArrayField(entity, field, length)(key) !== undefined) {
    length += 1;
  }

  return length;
}

function readTeamRows(demo, entity) {
  const length = getArrayLength(entity, 'm_vecPlayerTeamData', 'm_iKills');
  const rows = [];

  for (let index = 0; index < length; index += 1) {
    const read = readArrayField(entity, 'm_vecPlayerTeamData', index);
    const team = getTeam(index);
    const hero = demo.getEntityByHandle(read('m_hSelectedHero', NULL_HANDLE));

    rows.push({
      assists: read('m_iAssists', 0),
      bountyRunes: read('m_iBountyRunes', 0),
      deaths: read('m_iDeaths', 0),
      handle: hero?.handle,
      heroId: read('m_nSelectedHeroID', null),
      key: index,
      kills: read('m_iKills', 0),
      level: read('m_iLevel', 0),
      name: `Player ${index + 1}`,
      powerRunes: read('m_iPowerRunes', 0),
      slot: index,
      team,
      teamSlot: read('m_iTeamSlot', index % TEAM_SIZE),
      teamfightParticipation: read('m_flTeamFightParticipation', 0),
      waterRunes: read('m_iWaterRunes', 0)
    });
  }

  return rows;
}

function readPlayerRows(entity) {
  const length = getArrayLength(entity, 'm_vecPlayerData', 'm_bIsValid');
  const rows = [];

  for (let index = 0; index < length; index += 1) {
    const read = readArrayField(entity, 'm_vecPlayerData', index);
    const isValid = read('m_bIsValid', false) === true;
    const isBroadcaster = read('m_bIsBroadcaster', false) === true;
    const team = read('m_iPlayerTeam', null);

    if (!isValid || isBroadcaster || (team !== RADIANT_TEAM && team !== DIRE_TEAM)) {
      continue;
    }

    rows.push({
      name: read('m_iszPlayerName', `Player ${index + 1}`),
      team
    });
  }

  return rows;
}

function getPlayers(demo) {
  const entity = findScoreboardEntity(demo);

  if (entity === null) {
    return [];
  }

  const teamRows = readTeamRows(demo, entity);
  const playerRows = readPlayerRows(entity);

  const playerQueues = new Map();

  for (const row of playerRows) {
    const queue = playerQueues.get(row.team) ?? [];

    queue.push(row);
    playerQueues.set(row.team, queue);
  }

  return teamRows.map((row) => {
    const queue = playerQueues.get(row.team) ?? [];
    const player = queue.shift();

    return {
      ...row,
      name: player?.name ?? row.name
    };
  });
}

function getCounters(demo) {
  const entity = findScoreboardEntity(demo);

  return entity === null ? [] : COUNTER_FIELDS.flatMap((fields) => getPlayerCounters(entity, fields));
}

function getCameraCommands({ DOTA_SPECTATOR_HERO_INDEX, DOTA_SPECTATOR_MODE }, slot) {
  return [ DOTA_SPECTATOR_MODE.create(PLAYER_PERSPECTIVE), DOTA_SPECTATOR_HERO_INDEX.create(slot) ];
}

export default {
  eventClasses: [ PLAYER_CLASS ],
  getCameraCommands,
  getCounters,
  getPlayers,
  hiddenEvents: [ ]
};
