import { InterceptorStage, MessagePacketType, Parser, ParserConfiguration, Printer } from '@deademx/cs2';

import DemoFile from '@deademx/examples-common/data/DemoFile.js';
import DemoProvider from '@deademx/examples-common/data/DemoProvider.js';
import PlayerNames from '@deademx/examples-common/data/PlayerNames.js';
import TablePrinter from '@deademx/examples-common/data/TablePrinter.js';

const NO_PLAYER_SLOT = 65535;
const MAX_HEALTH = 100;
const HITGROUP_HEAD = 1;
const TOP_WEAPONS = 3;

(async () => {
    const reader = await DemoProvider.resolve(DemoFile.CS2_REPLAY_20261006_FALCONS_VS_NATUS_VINCERE_M1_INFERNO);

    const parser = new Parser(new ParserConfiguration({
        messagePacketTypes: [ MessagePacketType.GE_SOURCE1_LEGACY_GAME_EVENT ]
    }));

    const statsBySlot = new Map();

    let healthBySlot = new Map();

    parser.registerPostInterceptor(InterceptorStage.LEGACY_GAME_EVENT, (demoPacket, messagePacket, event) => {
        if (event.descriptor.name === 'round_freeze_end') {
            healthBySlot = new Map();

            return;
        }

        if (event.descriptor.name !== 'player_hurt') {
            return;
        }

        const hurt = event.values;

        const damage = Math.min(hurt.dmg_health, healthBySlot.get(hurt.userid) ?? MAX_HEALTH);

        healthBySlot.set(hurt.userid, hurt.health);

        if (hurt.attacker === NO_PLAYER_SLOT || hurt.attacker === hurt.userid) {
            return;
        }

        let stats = statsBySlot.get(hurt.attacker) || null;

        if (stats === null) {
            stats = {
                name: PlayerNames.getPlayerName(parser.getDemo(), hurt.attacker),
                hits: 0,
                headHits: 0,
                damage: 0,
                damageByWeapon: new Map()
            };

            statsBySlot.set(hurt.attacker, stats);
        }

        stats.hits += 1;
        stats.damage += damage;

        if (hurt.hitgroup === HITGROUP_HEAD) {
            stats.headHits += 1;
        }

        stats.damageByWeapon.set(hurt.weapon, (stats.damageByWeapon.get(hurt.weapon) || 0) + damage);
    });

    await parser.parse(reader);
    await parser.dispose();

    const printer = new Printer(parser);

    printer.printStats();

    printDamage(statsBySlot);
})();

function printDamage(statsBySlot) {
    const ranked = [ ...statsBySlot.values() ].sort((a, b) => b.damage - a.damage);

    const table = new TablePrinter([ 'Player', 'Hits', 'Dmg', 'HS%', 'Avg/Hit', 'Top weapons' ]);

    for (const stats of ranked) {
        const headHits = `${Math.round(100 * stats.headHits / stats.hits)}%`;
        const averageDamage = (stats.damage / stats.hits).toFixed(1);

        table.addRow([ stats.name, stats.hits, stats.damage, headHits, averageDamage, getTopWeapons(stats) ]);
    }

    console.log('\n=== Damage dealt, team damage included ===');

    table.print();
}

function getTopWeapons(stats) {
    return [ ...stats.damageByWeapon.entries() ]
        .sort((a, b) => b[1] - a[1])
        .slice(0, TOP_WEAPONS)
        .map(([ weapon, damage ]) => `${weapon}:${damage}`)
        .join(', ');
}
