<h1 align="center">
<a href="https://deadem.com" alt="">
<img alt="deadem" src="https://deadem.com/logo80.svg" height="80" />
</a>
<br/>
@deademx/cs2
<br/>
</h1>

<a href="https://github.com/Igor-Losev/deadem/actions/workflows/ci.yml" alt=""><img src="https://github.com/Igor-Losev/deadem/actions/workflows/ci.yml/badge.svg" /></a>
<a href="https://www.npmjs.com/package/@deademx/cs2" alt=""><img src="https://img.shields.io/npm/v/%40deademx%2Fcs2" /></a>
<a href="https://github.com/Igor-Losev/deadem" alt=""><img src="https://img.shields.io/badge/Counter--Strike%202-1.42.0.1-darkGreen" /></a>

**@deademx/cs2** is a Source 2 demo toolkit (parser, player, cutter) for Counter-Strike 2 in Node.js, Deno, Bun and browsers.

The model and the API are described in the [`@deademx/engine` documentation](https://github.com/Igor-Losev/deadem/blob/main/packages/engine/README.md). This page covers Counter-Strike 2: where its data lives, examples and performance.

Other games: [`@deademx/deadlock`](https://github.com/Igor-Losev/deadem/blob/main/packages/deadlock/README.md) for Deadlock and [`@deademx/dota2`](https://github.com/Igor-Losev/deadem/blob/main/packages/dota2/README.md) for Dota 2.

## Contents

- [Installation](#installation)<br/>
  From npm or as a browser bundle.
- [Quick Start](#quick-start)<br/>
  The scoreboard of a match.
- [Where to Find](#where-to-find)<br/>
  Counter-Strike 2 data and its source.
- [Examples](#examples)<br/>
  Runnable scripts.
- [Compatibility](#compatibility)<br/>
  Game builds and runtimes.
- [Performance](#performance)<br/>
  Speed and memory.
- [License](#license)<br/>
  MIT.

## Installation

### npm

```shell
npm install @deademx/cs2 --save
```

```js
import { Cutter, Parser, Player } from '@deademx/cs2';
```

The same import works in Node.js, Deno, Bun and in a browser app built with a bundler such as Vite or webpack.

### CDN

```html
<script src="//cdn.jsdelivr.net/npm/@deademx/cs2@5.X.X/dist/deadem-cs2.min.js"></script>
```

```js
const { Cutter, Parser, Player } = window.deadem.cs2;
```

## Quick Start

```js
import { createReadStream } from 'node:fs';

import { Parser } from '@deademx/cs2';

const parser = new Parser();

await parser.parse(createReadStream('./match.dem'));

for (const controller of parser.getDemo().getEntitiesByClassName('CCSPlayerController')) {
    if (controller.getField('m_iTeamNum') < 2) continue; // spectators and SourceTV

    const name = controller.getField('m_iszPlayerName');
    const kills = controller.getField('m_pActionTrackingServices.m_matchStats.m_iKills');
    const deaths = controller.getField('m_pActionTrackingServices.m_matchStats.m_iDeaths');
    const assists = controller.getField('m_pActionTrackingServices.m_matchStats.m_iAssists');
    const mvps = controller.getField('m_iMVPs');

    console.log(`${name}: ${kills}/${deaths}/${assists}, ${mvps} MVPs`);
}

await parser.dispose();
```

## Where to Find

The table lists the most common data. [Deadem Explorer](https://deadem.com) shows every entity with its fields and their types.

| Data | Kind | Source |
| --- | --- | --- |
| Player name, team and Steam ID | Entity | `CCSPlayerController`: `m_iszPlayerName`, `m_iTeamNum`, `m_steamID` |
| Kills, deaths, assists and damage | Entity | `CCSPlayerController`, under `m_pActionTrackingServices.m_matchStats`: `m_iKills`, `m_iDeaths`, `m_iAssists`, `m_iDamage` |
| Score, MVPs and money | Entity | `CCSPlayerController`: `m_iScore`, `m_iMVPs`, `m_pInGameMoneyServices.m_iAccount` |
| Player health and armor | Entity | `CCSPlayerPawn`: `m_iHealth`, `m_ArmorValue` |
| Player position | Entity | `CCSPlayerPawn`, under `CBodyComponent.m_skeletonInstance.m_vecOrigin`: a cell and an offset in it per axis, `m_cellX` and `m_vecX` |
| Pawn of a player | Entity | `m_hPlayerPawn` on the controller. `m_hController` on the pawn can be empty while the player is dead |
| Active weapon | Entity | `m_pWeaponServices.m_hActiveWeapon` on the pawn, for example `CAK47` or `CWeaponAWP` |
| Rounds, warmup and bomb | Entity | `CCSGameRulesProxy`, under `m_pGameRules`: `m_totalRoundsPlayed`, `m_bWarmupPeriod`, `m_bFreezePeriod`, `m_bBombPlanted` |
| Team names and score | Entity | `CCSTeam`: `m_iTeamNum`, `m_szClanTeamname`, `m_iScore` |
| Kill feed | Legacy game event | `player_death`: `userid` and `attacker` (player slots), `weapon`, `headshot` |
| Damage per hit | Legacy game event | `player_hurt`: `userid` and `attacker` (player slots), `dmg_health`, `hitgroup` |
| Chat | Message | `USER_MESSAGE_SAY_TEXT_2`: `param1` (player name), `param2` (text) |
| Player info | String table | `StringTableType.USER_INFO`: `name`, `steamid` |
| Player input | User command | `command.state`: `base.viewangles`, `inputHistory` |

Field prefixes:

- `m_h*` holds a handle for `demo.getEntityByHandle()`.

## Examples

The scripts live in [`examples-node-cs2`](https://github.com/Igor-Losev/deadem/tree/main/packages/examples-node-cs2/scripts). A script runs with `node ./packages/examples-node-cs2/scripts/<file>`. Missing demos are downloaded from [deadem.com](https://deadem.com), and scripts that read a demo accept `--demo=<path>`.

Parser:

- [`100_parse.js`](https://github.com/Igor-Losev/deadem/blob/main/packages/examples-node-cs2/scripts/100_parse.js): parse a single replay.
- [`101_parse_multiple.js`](https://github.com/Igor-Losev/deadem/blob/main/packages/examples-node-cs2/scripts/101_parse_multiple.js): parse several replays, for example `--matches="2026-05-15-natus-vincere-vs-vitality-m1-dust2,2026-05-15-natus-vincere-vs-vitality-m2-anubis"`.
- [`102_parse_selective.js`](https://github.com/Igor-Losev/deadem/blob/main/packages/examples-node-cs2/scripts/102_parse_selective.js): parse with filters.
- [`103_parse_damage.js`](https://github.com/Igor-Losev/deadem/blob/main/packages/examples-node-cs2/scripts/103_parse_damage.js): damage by attacker from `player_hurt` events.
- [`104_parse_rounds.js`](https://github.com/Igor-Losev/deadem/blob/main/packages/examples-node-cs2/scripts/104_parse_rounds.js): the winner, the reason and the score of every round.
- [`105_parse_chat.js`](https://github.com/Igor-Losev/deadem/blob/main/packages/examples-node-cs2/scripts/105_parse_chat.js): chat messages by channel.
- [`106_parse_kill_feed.js`](https://github.com/Igor-Losev/deadem/blob/main/packages/examples-node-cs2/scripts/106_parse_kill_feed.js): the kill feed with weapons, headshots and distance.
- [`107_parse_bomb_timeline.js`](https://github.com/Igor-Losev/deadem/blob/main/packages/examples-node-cs2/scripts/107_parse_bomb_timeline.js): bomb pickups, drops, plants, defuses and explosions.
- [`108_parse_match_summary.js`](https://github.com/Igor-Losev/deadem/blob/main/packages/examples-node-cs2/scripts/108_parse_match_summary.js): the match scoreboard from `player_death` events.
- [`109_parse_input_activity.js`](https://github.com/Igor-Losev/deadem/blob/main/packages/examples-node-cs2/scripts/109_parse_input_activity.js): player input while alive: view speed, movement and mouse use.
- [`110_parse_opening_kills.js`](https://github.com/Igor-Losev/deadem/blob/main/packages/examples-node-cs2/scripts/110_parse_opening_kills.js): the first kill of every round and opening kills by player.
- [`111_parse_multi_kills.js`](https://github.com/Igor-Losev/deadem/blob/main/packages/examples-node-cs2/scripts/111_parse_multi_kills.js): 3k, 4k and ace rounds with the time of the first and the last kill.
- [`112_parse_economy.js`](https://github.com/Igor-Losev/deadem/blob/main/packages/examples-node-cs2/scripts/112_parse_economy.js): team equipment value and buy type of every round.

Player:

- [`200_play.js`](https://github.com/Igor-Losev/deadem/blob/main/packages/examples-node-cs2/scripts/200_play.js): load, seek, play and pause a replay.

Cutter:

- [`400_cut.js`](https://github.com/Igor-Losev/deadem/blob/main/packages/examples-node-cs2/scripts/400_cut.js): cut a tick window from a replay and set the spectator camera.

## Compatibility

- **Game builds:** Counter-Strike 2 demos from version `1.42.0.1` and below.
- **Runtimes:** Node.js 18 and later, Deno, Bun, and Chrome, Firefox, Safari and Edge.

## Performance

| Configuration | Ticks/sec | MB/sec | 30-min replay, sec | Max RSS, MB |
| --- | --- | --- | --- | --- |
| Everything | 32 492 | 62 | ~3.55 | 236 |
| Chat only | 153 302 | 292 | ~0.75 | 329 |
| Player controllers only | 93 032 | 177 | ~1.24 | 256 |
| User commands only | 56 737 | 108 | ~2.03 | 218 |

```js
// Everything
ParserConfiguration.DEFAULT

// Chat only
new ParserConfiguration({ messagePacketTypes: [ MessagePacketType.USER_MESSAGE_SAY_TEXT_2 ] })

// Player controllers only
new ParserConfiguration({ messagePacketTypes: [ MessagePacketType.SVC_PACKET_ENTITIES ], entityClasses: [ 'CCSPlayerController' ] })

// User commands only
new ParserConfiguration({ messagePacketTypes: [ MessagePacketType.SVC_USER_COMMANDS ] })
```

Measured with [`000_benchmark.js`](https://github.com/Igor-Losev/deadem/blob/main/packages/examples-node-cs2/scripts/000_benchmark.js) on Node.js v26.14.0. Filters, speed and memory tips are in the [engine documentation](https://github.com/Igor-Losev/deadem/blob/main/packages/engine/README.md#performance).

## License

[MIT](https://github.com/Igor-Losev/deadem/blob/main/LICENSE)
