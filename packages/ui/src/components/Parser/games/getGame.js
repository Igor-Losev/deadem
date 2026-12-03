import cs2 from './cs2';
import deadlock from './deadlock';
import dota2 from './dota2';

const GAMES = { cs2, deadlock, dota2 };

export default function getGame(library) {
  return GAMES[library?.gameCode] ?? deadlock;
}
