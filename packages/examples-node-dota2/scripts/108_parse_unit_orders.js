import { InterceptorStage, MessagePacketType, Parser, ParserConfiguration, Printer } from '@deademx/dota2';

import DemoFile from '@deademx/examples-common/demos/DemoFile.js';
import DemoProvider from '@deademx/examples-common/demos/DemoProvider.js';
import Formatter from '@deademx/examples-common/output/Formatter.js';
import PlayerNames from '@deademx/examples-common/game/PlayerNames.js';
import TablePrinter from '@deademx/examples-common/output/TablePrinter.js';

const UINT32_SIGN_BIT = 2 ** 31;

(async () => {
    const reader = await DemoProvider.resolve(DemoFile.DOTA2_REPLAY_9107450956);

    const parser = new Parser(new ParserConfiguration({
        messagePacketTypes: [ MessagePacketType.DOTA_UM_SPECTATOR_PLAYER_UNIT_ORDERS, MessagePacketType.SVC_PACKET_ENTITIES ],
        entityClasses: [ 'CDOTAPlayerController', 'CDOTA_PlayerResource' ]
    }));

    const rows = new Map();

    let orders = 0;

    parser.registerPostInterceptor(InterceptorStage.MESSAGE_PACKET, (demoPacket, messagePacket) => {
        if (!messagePacket.is(MessagePacketType.DOTA_UM_SPECTATOR_PLAYER_UNIT_ORDERS)) {
            return;
        }

        const data = messagePacket.data;

        const row = getRow(rows, data.entindex);

        if (row.name === null) {
            const demo = parser.getDemo();

            row.name = PlayerNames.getByPlayerId(demo, demo.getEntity(data.entindex).getField('m_nPlayerID'));
        }

        if (row.tickFirst === null) {
            row.tickFirst = demoPacket.tick;
        }

        if (data.lastOrderLatency < UINT32_SIGN_BIT) {
            row.latency += data.lastOrderLatency;
            row.latencySamples += 1;
        }

        if (data.units.length > 1) {
            row.multiUnit += 1;
        }

        if (data.queue) {
            row.queued += 1;
        }

        row.orders += 1;
        row.tickLast = demoPacket.tick;

        orders += 1;
    });

    await parser.parse(reader);

    const tickRate = parser.getDemo().server.tickRate;

    await parser.dispose();

    const printer = new Printer(parser);

    printer.printStats();

    console.log(`\n=== Unit orders issued by each player across ${Formatter.formatNumber(orders)} orders (server runs at ${Formatter.formatNumber(tickRate)} ticks/s) ===`);

    const table = new TablePrinter([ 'Player', 'Orders', 'Playtime', 'Orders/min', 'Queued', 'Multi-unit', 'Avg latency (ms)' ]);

    for (const row of [ ...rows.values() ].sort((a, b) => b.orders - a.orders)) {
        const minutes = (row.tickLast - row.tickFirst) / tickRate / 60;

        const playtime = `${Formatter.formatNumber(minutes, 1)} min`;
        const queued = `${Formatter.formatNumber(100 * row.queued / row.orders, 2)}%`;
        const multiUnit = `${Formatter.formatNumber(100 * row.multiUnit / row.orders, 1)}%`;

        table.addRow([ row.name, Formatter.formatNumber(row.orders), playtime, Formatter.formatNumber(row.orders / minutes, 1), queued, multiUnit, Formatter.formatNumber(row.latency / row.latencySamples, 1) ]);
    }

    table.print();
})();

function getRow(rows, index) {
    let row = rows.get(index);

    if (row === undefined) {
        row = {
            name: null,
            orders: 0,
            queued: 0,
            multiUnit: 0,
            latency: 0,
            latencySamples: 0,
            tickFirst: null,
            tickLast: 0
        };

        rows.set(index, row);
    }

    return row;
}
