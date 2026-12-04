import cs2 from './cs2';
import deadlock from './deadlock';
import dota2 from './dota2';

export const GAMES = [ deadlock, dota2, cs2 ];

export function getGame(code) {
  return GAMES.find((game) => game.code === code);
}
