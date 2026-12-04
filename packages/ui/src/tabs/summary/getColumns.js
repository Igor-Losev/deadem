import { amber, blue, blueGrey, cyan, deepOrange, green, orange, purple, red } from '@mui/material/colors';

const CS2_TEAM_LABELS = { 2: 'T', 3: 'CT' };

const NAME = { getValue: ({ name }) => name ?? '', header: 'Player' };

function createStat(header, key, color, format = (value) => value.toLocaleString('en-US')) {
  const getValue = (player) => player[key] ?? 0;

  return { align: 'right', color, getValue, header, render: (player) => format(getValue(player)) };
}

const SCORE = [
  createStat('K', 'kills', green[400]),
  createStat('D', 'deaths', red[400]),
  createStat('A', 'assists', blueGrey[300])
];

const COLUMNS = {
  cs2: [
    NAME,
    createStat('Team', 'team', undefined, (team) => CS2_TEAM_LABELS[team]),
    { align: 'right', getValue: ({ weapon }) => weapon ?? '', header: 'Weapon', render: ({ weapon }) => weapon ?? '—', sx: { width: 110 } },
    ...SCORE,
    createStat('HS', 'headshotKills', amber[300]),
    createStat('Damage', 'damage', deepOrange[300]),
    createStat('Utility Dmg', 'utilityDamage', orange.A200),
    createStat('MVPs', 'mvps', purple[200])
  ],
  deadlock: [
    NAME,
    createStat('Team', 'team'),
    createStat('Net Worth', 'netWorth', amber[300]),
    ...SCORE,
    createStat('Damage', 'heroDamage', deepOrange[300]),
    createStat('Obj Damage', 'objectiveDamage', orange.A200),
    createStat('Healing', 'healing', cyan[300])
  ],
  dota2: [
    NAME,
    createStat('Team', 'team'),
    createStat('Hero', 'heroId', amber[300]),
    createStat('Lvl', 'level', blue[200]),
    ...SCORE,
    createStat('Teamfight', 'teamfightParticipation', deepOrange[300], (share) => `${Math.round(share * 100)}%`),
    createStat('Bounty', 'bountyRunes', orange[200]),
    createStat('Power', 'powerRunes', purple[200]),
    createStat('Water', 'waterRunes', cyan[300])
  ]
};

export default function getColumns(library) {
  return COLUMNS[library.gameCode];
}
