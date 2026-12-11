import { InterceptorStage, MessagePacketType, Parser, ParserConfiguration, Printer, StringTableType } from '@deademx/dota2';
import { DOTA_COMBATLOG_TYPES } from '@deademx/dota2/proto';

import DemoFile from '@deademx/examples-common/demos/DemoFile.js';
import DemoProvider from '@deademx/examples-common/demos/DemoProvider.js';
import DotaGameClock from '@deademx/examples-common/game/DotaGameClock.js';
import Formatter from '@deademx/examples-common/output/Formatter.js';
import TablePrinter from '@deademx/examples-common/output/TablePrinter.js';

const BOSSES = [ 'npc_dota_roshan', 'npc_dota_miniboss' ];
const TEAMS = { 2: 'Radiant', 3: 'Dire', 4: 'Neutral' };

const OBJECTIVE_PREFIX = /^npc_dota_((good|bad)guys_)?/;
const UNIT_PREFIX = /^npc_dota_(hero_)?/;

(async () => {
    const reader = await DemoProvider.resolve(DemoFile.DOTA2_REPLAY_9107450956);

    const parser = new Parser(new ParserConfiguration({
        messagePacketTypes: [ MessagePacketType.DOTA_UM_COMBAT_LOG_DATA_HLTV, MessagePacketType.SVC_PACKET_ENTITIES ],
        entityClasses: [ 'CDOTAGamerulesProxy' ]
    }));

    const table = new TablePrinter([ 'Time', 'Objective', 'Owner', 'Last hit' ]);

    parser.registerPostInterceptor(InterceptorStage.MESSAGE_PACKET, (demoPacket, messagePacket) => {
        if (!messagePacket.is(MessagePacketType.DOTA_UM_COMBAT_LOG_DATA_HLTV) || messagePacket.data.type !== DOTA_COMBATLOG_TYPES.DOTA_COMBATLOG_DEATH) {
            return;
        }

        const demo = parser.getDemo();
        const log = messagePacket.data;

        const names = demo.stringTableContainer.getByType(StringTableType.COMBAT_LOG_NAMES);
        const target = names.getEntryById(log.targetName).key;

        if (!log.isTargetBuilding && !BOSSES.includes(target)) {
            return;
        }

        const attacker = names.getEntryById(log.attackerName).key;

        table.addRow([ Formatter.formatTime(DotaGameClock.getSeconds(demo)), target.replace(OBJECTIVE_PREFIX, ''), TEAMS[log.targetTeam], attacker.replace(UNIT_PREFIX, '') ]);
    });

    await parser.parse(reader);
    await parser.dispose();

    const printer = new Printer(parser);

    printer.printStats();

    console.log('\n=== Objectives destroyed ===');

    table.print();
})();
