import { amber, blue, blueGrey, cyan, deepOrange, green, orange, purple, red } from '@mui/material/colors';

const CS2_TEAM_LABELS = { 2: 'T', 3: 'CT' };

const getStat = (key) => (player) => player[key] ?? 0;

const CS2_COLUMNS = [
  { header: 'Player', value: (player) => player.name ?? '', selector: (player) => player.name },
  { header: 'Team', value: getStat('team'), selector: (player) => CS2_TEAM_LABELS[player.team] ?? '-', align: 'right' },
  { header: 'Weapon', value: (player) => player.weapon ?? '', selector: (player) => player.weapon ?? '—', align: 'right', width: '110px' },
  { header: 'K', value: getStat('kills'), selector: getStat('kills'), align: 'right', color: green[400] },
  { header: 'D', value: getStat('deaths'), selector: getStat('deaths'), align: 'right', color: red[400] },
  { header: 'A', value: getStat('assists'), selector: getStat('assists'), align: 'right', color: blueGrey[300] },
  { header: 'HS', value: getStat('headshotKills'), selector: getStat('headshotKills'), align: 'right', color: amber[300] },
  { header: 'Damage', value: getStat('damage'), selector: (player) => getStat('damage')(player).toLocaleString(), align: 'right', color: deepOrange[300] },
  { header: 'Utility Dmg', value: getStat('utilityDamage'), selector: (player) => getStat('utilityDamage')(player).toLocaleString(), align: 'right', color: orange.A200 },
  { header: 'MVPs', value: getStat('mvps'), selector: getStat('mvps'), align: 'right', color: purple[200] }
];

const DEADLOCK_COLUMNS = [
  { header: 'Player', value: (player) => player.name ?? '', selector: (player) => player.name },
  { header: 'Team', value: (player) => player.team ?? 0, selector: (player) => player.team, align: 'right' },
  { header: 'Net Worth', value: (player) => player.netWorth ?? 0, selector: (player) => (player.netWorth ?? 0).toLocaleString(), align: 'right', color: amber[300] },
  { header: 'K', value: (player) => player.kills ?? 0, selector: (player) => player.kills, align: 'right', color: green[400] },
  { header: 'D', value: (player) => player.deaths ?? 0, selector: (player) => player.deaths, align: 'right', color: red[400] },
  { header: 'A', value: (player) => player.assists ?? 0, selector: (player) => player.assists, align: 'right', color: blueGrey[300] },
  { header: 'Damage', value: (player) => player.heroDamage ?? 0, selector: (player) => (player.heroDamage ?? 0).toLocaleString(), align: 'right', color: deepOrange[300] },
  { header: 'Obj Damage', value: (player) => player.objectiveDamage ?? 0, selector: (player) => (player.objectiveDamage ?? 0).toLocaleString(), align: 'right', color: orange.A200 },
  { header: 'Healing', value: (player) => player.healing ?? 0, selector: (player) => (player.healing ?? 0).toLocaleString(), align: 'right', color: cyan[300] }
];

const DOTA_COLUMNS = [
  { header: 'Player', value: (player) => player.name ?? '', selector: (player) => player.name },
  { header: 'Team', value: (player) => player.team ?? 0, selector: (player) => player.team, align: 'right' },
  { header: 'Hero', value: (player) => player.heroId ?? 0, selector: (player) => player.heroId ?? '-', align: 'right', color: amber[300] },
  { header: 'Lvl', value: (player) => player.level ?? 0, selector: (player) => player.level ?? '-', align: 'right', color: blue[200] },
  { header: 'K', value: (player) => player.kills ?? 0, selector: (player) => player.kills, align: 'right', color: green[400] },
  { header: 'D', value: (player) => player.deaths ?? 0, selector: (player) => player.deaths, align: 'right', color: red[400] },
  { header: 'A', value: (player) => player.assists ?? 0, selector: (player) => player.assists, align: 'right', color: blueGrey[300] },
  { header: 'Teamfight', value: (player) => player.teamfightParticipation ?? 0, selector: (player) => `${Math.round((player.teamfightParticipation ?? 0) * 100)}%`, align: 'right', color: deepOrange[300] },
  { header: 'Bounty', value: (player) => player.bountyRunes ?? 0, selector: (player) => player.bountyRunes, align: 'right', color: orange[200] },
  { header: 'Power', value: (player) => player.powerRunes ?? 0, selector: (player) => player.powerRunes, align: 'right', color: purple[200] },
  { header: 'Water', value: (player) => player.waterRunes ?? 0, selector: (player) => player.waterRunes, align: 'right', color: cyan[300] }
];

const COLUMNS = { cs2: CS2_COLUMNS, deadlock: DEADLOCK_COLUMNS, dota2: DOTA_COLUMNS };

export default function getColumns(library) {
  return COLUMNS[library?.gameCode] ?? DEADLOCK_COLUMNS;
}
