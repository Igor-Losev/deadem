import { InterceptorStage, MessagePacketType, Parser, ParserConfiguration, Printer, StringTableType } from '@deademx/dota2';
import { DOTA_COMBATLOG_TYPES } from '@deademx/dota2/proto';

import DemoFile from '@deademx/examples-common/demos/DemoFile.js';
import DemoProvider from '@deademx/examples-common/demos/DemoProvider.js';
import Formatter from '@deademx/examples-common/output/Formatter.js';
import TablePrinter from '@deademx/examples-common/output/TablePrinter.js';

const HERO_NAME_PREFIX = 'npc_dota_hero_';
const TEAMS = { 2: 'Radiant', 3: 'Dire' };

(async () => {
    const reader = await DemoProvider.resolve(DemoFile.DOTA2_REPLAY_9107450956);

    const parser = new Parser(new ParserConfiguration({ messagePacketTypes: [ MessagePacketType.DOTA_UM_COMBAT_LOG_DATA_HLTV ] }));

    const rows = new Map();

    parser.registerPostInterceptor(InterceptorStage.MESSAGE_PACKET, (demoPacket, messagePacket) => {
        if (!messagePacket.is(MessagePacketType.DOTA_UM_COMBAT_LOG_DATA_HLTV)) {
            return;
        }

        const log = messagePacket.data;

        if (log.type !== DOTA_COMBATLOG_TYPES.DOTA_COMBATLOG_DAMAGE || !log.isTargetHero || log.isTargetIllusion || log.attackerTeam === log.targetTeam) {
            return;
        }

        const names = parser.getDemo().stringTableContainer.getByType(StringTableType.COMBAT_LOG_NAMES);
        const source = names.getEntryById(log.damageSourceName).key;

        if (!source.startsWith(HERO_NAME_PREFIX)) {
            return;
        }

        const hero = source.slice(HERO_NAME_PREFIX.length);

        if (!rows.has(hero)) {
            rows.set(hero, { hero, team: TEAMS[log.attackerTeam], damage: 0 });
        }

        rows.get(hero).damage += log.value;
    });

    await parser.parse(reader);
    await parser.dispose();

    const printer = new Printer(parser);

    printer.printStats();

    console.log('\n=== Damage to enemy heroes, including summons and illusions ===');

    const table = new TablePrinter([ 'Hero', 'Team', 'Hero damage' ]);

    for (const row of [ ...rows.values() ].sort((a, b) => b.damage - a.damage)) {
        table.addRow([ row.hero, row.team, Formatter.formatNumber(row.damage) ]);
    }

    table.print();
})();
