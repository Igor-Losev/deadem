import { InterceptorStage, MessagePacketType, Parser, ParserConfiguration, Printer } from '@deademx/cs2';

import DemoFile from '@deademx/examples-common/demos/DemoFile.js';
import DemoProvider from '@deademx/examples-common/demos/DemoProvider.js';
import Formatter from '@deademx/examples-common/output/Formatter.js';
import TablePrinter from '@deademx/examples-common/output/TablePrinter.js';

(async () => {
    const reader = await DemoProvider.resolve(DemoFile.CS2_REPLAY_20261006_FALCONS_VS_NATUS_VINCERE_M1_INFERNO);

    const parser = new Parser(new ParserConfiguration({
        messagePacketTypes: [ MessagePacketType.SVC_USER_COMMANDS, MessagePacketType.SVC_PACKET_ENTITIES ],
        entityClasses: [ 'CCSGameRulesProxy', 'CCSPlayerController' ]
    }));

    const rows = new Map();

    parser.registerPostInterceptor(InterceptorStage.USER_COMMAND, (demoPacket, messagePacket, events) => {
        const demo = parser.getDemo();

        const rules = demo.getEntitiesByClassName('CCSGameRulesProxy')[0] || null;
        const frozen = rules === null || rules.getField('m_pGameRules.m_bFreezePeriod');

        for (const event of events) {
            const slot = event.userCommand.slot;
            const base = event.userCommand.state.base;

            const row = getRow(rows, slot);

            // The controller of player slot N is entity N + 1.
            const controller = demo.getEntity(slot + 1);

            if (frozen || controller === null || !controller.getField('m_bPawnIsAlive') || base?.viewangles === undefined) {
                row.viewX = null;

                continue;
            }

            const viewangles = base.viewangles;

            if (row.viewX !== null) {
                row.viewPath += Math.abs(wrapDegrees(viewangles.x - row.viewX)) + Math.abs(wrapDegrees(viewangles.y - row.viewY));
            }

            if (base.forwardmove !== 0 || base.leftmove !== 0) {
                row.moving += 1;
            }

            if (base.mousedx !== 0 || base.mousedy !== 0) {
                row.mouse += 1;
            }

            row.commands += 1;
            row.viewX = viewangles.x;
            row.viewY = viewangles.y;
        }
    });

    await parser.parse(reader);

    const demo = parser.getDemo();
    const tickRate = demo.server.tickRate;

    const ranked = [ ...rows.values() ]
        .filter(row => row.commands > 0)
        .sort((a, b) => b.commands - a.commands);

    const table = new TablePrinter([ 'Player', 'Alive (min)', 'View (deg/s)', 'Moving', 'Mouse input' ]);

    for (const row of ranked) {
        const seconds = row.commands / tickRate;

        const moving = `${Formatter.formatNumber(100 * row.moving / row.commands, 1)}%`;
        const mouse = `${Formatter.formatNumber(100 * row.mouse / row.commands, 1)}%`;

        table.addRow([ getPlayerName(demo, row.slot), Formatter.formatNumber(seconds / 60, 1), Formatter.formatNumber(row.viewPath / seconds, 1), moving, mouse ]);
    }

    await parser.dispose();

    const printer = new Printer(parser);

    printer.printStats();

    console.log('\n=== Input while alive, freeze time excluded ===');

    table.print();
})();

function getRow(rows, slot) {
    let row = rows.get(slot) || null;

    if (row === null) {
        row = {
            slot,
            commands: 0,
            moving: 0,
            mouse: 0,
            viewPath: 0,
            viewX: null,
            viewY: 0
        };

        rows.set(slot, row);
    }

    return row;
}

function getPlayerName(demo, slot) {
    const controller = demo.getEntity(slot + 1);

    if (controller === null) {
        return `slot ${slot}`;
    }

    return controller.getField('m_iszPlayerName');
}

function wrapDegrees(degrees) {
    return degrees - 360 * Math.round(degrees / 360);
}
